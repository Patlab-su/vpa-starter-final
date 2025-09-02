import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api";
import {
  ArrowLeft,
  Check,
  X,
  Filter,
  Image as ImageIcon,
} from "lucide-react";
import BottomNav from "../components/BottomNav";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_BASE || "http://localhost:3000";

const TYPE_LABEL = {
  Materials: "ค่าวัสดุก่อสร้าง",
  Labor: "ค่าแรงคนงาน",
  Equipment: "ค่าเช่าอุปกรณ์",
  Transportation: "ค่าขนส่ง",
  Utilities: "ค่าสาธารณูปโภค",
  Other: "อื่นๆ",
};

export default function PendingExpenses() {
  const navigate = useNavigate();
  const { user } = useAuth(); // ✅ role มาจาก AuthContext

  const [sites, setSites] = useState([]);
  const [siteId, setSiteId] = useState(""); // "" = ทั้งหมด
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal ปฏิเสธ
  const [rejecting, setRejecting] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const total = useMemo(
    () => items.reduce((s, it) => s + Number(it.amount || 0), 0),
    [items]
  );

  const loadSites = async () => {
    try {
      const res = await axios.get(`/api/sites`);
      setSites(res.data?.data || []);
    } catch (e) {
      console.error("load sites error", e);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const qs = new URLSearchParams({ status: "Pending" });
      if (siteId) qs.set("site_id", siteId);

      const res = await axios.get(`/api/expenses?${qs.toString()}`);
      setItems(res.data?.data || []);
    } catch (e) {
      console.error("load pending expenses error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSites();
  }, []);
  useEffect(() => {
    loadData();
  }, [siteId]);

  const approve = async (expenseId) => {
    try {
      await axios.put(`/api/expenses/${expenseId}/approve`);
      setItems((prev) => prev.filter((x) => x.expense_id !== expenseId));
    } catch (e) {
      console.error("approve error", e);
      alert("อนุมัติไม่สำเร็จ");
    }
  };

  const reject = async () => {
    if (!rejecting) return;
    try {
      await axios.put(`/api/expenses/${rejecting.expense_id}/reject`, {
        reason: rejectReason,
      });
      setItems((prev) =>
        prev.filter((x) => x.expense_id !== rejecting.expense_id)
      );
      setRejectReason("");
      setRejecting(null);
    } catch (e) {
      console.error("reject error", e);
      alert("ปฏิเสธไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-white pb-28">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-screen-sm px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-blue-600"
          >
            <ArrowLeft className="w-5 h-5" /> ย้อนกลับ
          </button>
          <h1 className="text-lg font-bold">บิลที่รอการอนุมัติ</h1>
        </div>
      </div>

      {/* Filters */}
      <div className="mx-auto max-w-screen-sm px-4 pt-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-700">กรองตามไซต์งาน</span>
        </div>
        <select
          value={siteId}
          onChange={(e) => setSiteId(e.target.value)}
          className="w-full border rounded-xl px-3 py-2"
        >
          <option value="">ทั้งหมด</option>
          {sites.map((s) => (
            <option key={s.site_id} value={s.site_id}>
              {s.site_name}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="mx-auto max-w-screen-sm px-4 py-6">
        {loading ? (
          <div className="text-gray-500">กำลังโหลด...</div>
        ) : items.length === 0 ? (
          <div className="text-gray-500 text-center bg-gray-50 rounded-xl py-6">
            ไม่มีบิลรออนุมัติ
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((e) => (
              <li
                key={e.expense_id}
                className="border rounded-2xl p-4 bg-white shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold">
                      {TYPE_LABEL[e.expense_type] || e.expense_type}
                    </div>
                    <div className="text-sm text-gray-600">
                      {e.description || "-"}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      วันที่:{" "}
                      {e.expense_date
                        ? new Date(e.expense_date).toLocaleDateString("th-TH")
                        : "-"}{" "}
                      • ผู้ขาย: {e.vendor_name || "-"}
                    </div>
                    <div className="mt-2 text-blue-900 font-bold">
                      {Number(e.amount).toLocaleString("th-TH", {
                        style: "currency",
                        currency: "THB",
                        maximumFractionDigits: 0,
                      })}
                    </div>

                    {e.receipt_image && (
                      <a
                        className="inline-flex items-center gap-1 text-sm text-blue-600 mt-2"
                        href={`${API}${e.receipt_image}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ImageIcon className="w-4 h-4" />
                        ดูใบเสร็จ
                      </a>
                    )}
                  </div>

                  {/* ✅ ปุ่มอนุมัติ/ปฏิเสธ เฉพาะ admin/ceo/secretary */}
                  {["admin", "ceo", "secretary"].includes(user?.role) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => approve(e.expense_id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                        title="อนุมัติ"
                      >
                        <Check className="w-4 h-4" /> อนุมัติ
                      </button>
                      <button
                        onClick={() => {
                          setRejecting(e);
                          setRejectReason("");
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                        title="ปฏิเสธ"
                      >
                        <X className="w-4 h-4" /> ปฏิเสธ
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Total */}
        {items.length > 0 && (
          <div className="mt-5 text-right font-bold text-blue-900">
            รวมยอดที่รออนุมัติ:{" "}
            {total.toLocaleString("th-TH", {
              style: "currency",
              currency: "THB",
              maximumFractionDigits: 0,
            })}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejecting && (
        <div className="fixed inset-0 bg-black/40 z-20 flex items-end md:items-center justify-center">
          <div className="bg-white w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-4">
            <div className="font-semibold">ปฏิเสธบิล</div>
            <div className="text-sm text-gray-600 mt-1">
              {TYPE_LABEL[rejecting.expense_type] || rejecting.expense_type} •{" "}
              {Number(rejecting.amount).toLocaleString("th-TH")} บาท
            </div>
            <label className="block text-sm font-medium mt-3">
              เหตุผลในการปฏิเสธ
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 mt-1"
              placeholder="ระบุเหตุผล (ถ้ามี)"
            />
            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => setRejecting(null)}
                className="px-4 py-2 rounded-lg border"
              >
                ยกเลิก
              </button>
              <button
                onClick={reject}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                ยืนยันการปฏิเสธ
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
