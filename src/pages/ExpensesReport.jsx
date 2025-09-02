import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api";
import { ArrowLeft, Plus } from "lucide-react";
import BottomNav from "../components/BottomNav";

const TYPE_LABEL = {
  Materials: "ค่าวัสดุก่อสร้าง",
  Labor: "ค่าแรงคนงาน",
  Equipment: "ค่าเช่าอุปกรณ์",
  Transportation: "ค่าขนส่ง",
  Utilities: "ค่าสาธารณูปโภค",
  Other: "อื่นๆ",
};

export default function ExpensesReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [expRes, sumRes, siteRes] = await Promise.all([
        // ✅ backend จะคืนเฉพาะ Approved เป็นค่าเริ่มต้นอยู่แล้ว
        axios.get(`/api/expenses?site_id=${id}`),
        axios.get(`/api/expenses/summary?site_id=${id}`),
        axios.get(`/api/sites/${id}`),
      ]);
      setExpenses(expRes.data?.data || []);
      setSummary(sumRes.data?.data || []);
      setSite(siteRes.data?.data || null);
    } catch (e) {
      console.error("โหลดข้อมูลค่าใช้จ่ายผิดพลาด:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const total = expenses.reduce((acc, cur) => acc + Number(cur.amount || 0), 0);

  if (loading) return <div className="p-4">กำลังโหลด...</div>;

  return (
    <div className="min-h-screen bg-white pb-28">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-blue-600"
        >
          <ArrowLeft className="w-5 h-5" /> ย้อนกลับ
        </button>
        <h1 className="text-lg font-bold">รายงานค่าใช้จ่าย</h1>
        <button
          onClick={() => navigate(`/sites/${id}/expenses/add`)}
          className="ml-auto flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          เพิ่มบิล
        </button>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-screen-sm px-4 py-6 space-y-8">
        {/* Site Info */}
        {site && (
          <div className="mb-2">
            <h2 className="text-xl font-bold text-blue-900">{site.site_name}</h2>
            {site.site_address && (
              <p className="text-gray-500 text-sm">{site.site_address}</p>
            )}
          </div>
        )}

        {/* ✅ Note */}
        <p className="text-xs text-gray-500 italic">
          * แสดงเฉพาะบิลที่อนุมัติแล้ว
        </p>

        {/* Summary by type */}
        <div>
          <h2 className="font-semibold mb-3 mt-2 text-gray-700">สรุปตามประเภท</h2>
          {summary.length === 0 ? (
            <div className="text-gray-500 text-center py-4 bg-gray-50 rounded-xl">
              ไม่มีข้อมูล
            </div>
          ) : (
            <ul className="divide-y rounded-xl border bg-white shadow-sm">
              {summary.map((s) => (
                <li
                  key={s.expense_type}
                  className="flex justify-between py-3 px-4 text-sm"
                >
                  <span className="font-medium">
                    {TYPE_LABEL[s.expense_type] || s.expense_type}
                  </span>
                  <span className="text-blue-900 font-semibold">
                    {Number(s.total_amount).toLocaleString("th-TH", {
                      style: "currency",
                      currency: "THB",
                      maximumFractionDigits: 0,
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Expense List */}
        <div>
          <h2 className="font-semibold mb-3 text-gray-700">ทุกรายการ</h2>
          {expenses.length === 0 ? (
            <div className="text-gray-500 text-center py-4 bg-gray-50 rounded-xl">
              ไม่มีรายการค่าใช้จ่าย
            </div>
          ) : (
            <ul className="space-y-3">
              {expenses.map((e) => (
                <li
                  key={e.expense_id}
                  className="border rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition"
                >
                  <div className="flex justify-between">
                    <span className="font-medium">
                      {TYPE_LABEL[e.expense_type] || e.expense_type}
                    </span>
                    <span className="text-sm text-gray-500">
                      {e.expense_date
                        ? new Date(e.expense_date).toLocaleDateString("th-TH")
                        : "-"}
                    </span>
                  </div>
                  <p className="text-gray-600">{e.description || "-"}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-500 text-sm">
                      {e.vendor_name ? `ผู้ขาย: ${e.vendor_name}` : ""}
                    </span>
                    <span className="font-bold text-blue-900">
                      {Number(e.amount).toLocaleString("th-TH", {
                        style: "currency",
                        currency: "THB",
                        maximumFractionDigits: 0,
                      })}
                    </span>
                  </div>
                  <p className="text-xs mt-1">
                    สถานะ:{" "}
                    <span
                      className={
                        e.status === "Approved"
                          ? "text-green-600"
                          : e.status === "Rejected"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }
                    >
                      {e.status}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 font-bold text-right text-lg text-blue-900">
            รวมทั้งหมด:{" "}
            {total.toLocaleString("th-TH", {
              style: "currency",
              currency: "THB",
              maximumFractionDigits: 0,
            })}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
