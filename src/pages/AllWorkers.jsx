// src/pages/AllWorkers.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Users, Plus, Pencil } from "lucide-react";
import BottomNav from "../components/BottomNav";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_BASE || "http://localhost:3000";
axios.defaults.withCredentials = true;

const Avatar = ({ name = "" }) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  return (
    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold shrink-0">
      {initials || "?"}
    </div>
  );
};

const AllWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = ["admin", "ceo", "secretary"].includes(user?.role);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API}/api/workers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWorkers(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch workers", err);
      }
    };
    fetchWorkers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 relative">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
        <div className="max-w-screen-sm mx-auto px-4 h-14 flex items-center">
          <h2 className="text-base font-bold">พนักงานทั้งหมด</h2>
        </div>
      </div>

      {/* List */}
      <div className="max-w-screen-sm mx-auto px-4 py-4 space-y-3">
        {workers.map((w) => {
          const fullName = `${w.first_name || ""} ${w.last_name || ""}`.trim();
          return (
            <div
              key={w.worker_id}
              onClick={() => navigate(`/workers/${w.worker_id}`)}
              className="group rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition cursor-pointer overflow-hidden"
            >
              <div className="p-4 flex items-center gap-3">
                <Avatar name={fullName || w.nickname} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-blue-900 truncate">
                    {fullName || w.nickname || "ไม่ทราบชื่อ"}
                  </p>
                  <p className="text-sm text-gray-600 truncate">
                    {w.position || "พนักงานก่อสร้าง"}
                  </p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">
                    ไซต์งาน: {w.assigned_sites?.join(", ") || "-"}
                  </p>
                </div>

                {/* ✅ ปุ่มแก้ไข เฉพาะ admin/ceo/secretary */}
                {canManage && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/workers/${w.worker_id}/edit`);
                    }}
                    className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200"
                    title="แก้ไขพนักงาน"
                  >
                    <Pencil className="w-4 h-4 text-gray-600" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {workers.length === 0 && (
          <div className="text-center text-gray-500 py-10">
            ยังไม่มีพนักงานในระบบ
          </div>
        )}
      </div>

      {/* ✅ Floating Add Button เฉพาะ admin/ceo/secretary */}
      {canManage && (
        <button
          onClick={() => navigate("/workers/add")}
          className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center hover:bg-blue-700 active:scale-95 transition"
          title="เพิ่มพนักงาน"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      <BottomNav active="users" />
    </div>
  );
};

export default AllWorkers;
