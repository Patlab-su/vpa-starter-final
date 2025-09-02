// src/pages/SiteAdd.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const API = import.meta.env.VITE_API_BASE || "http://localhost:3000";

axios.defaults.withCredentials = true;

export default function SiteAdd() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const decoded = token ? jwtDecode(token) : {};
      const created_by = decoded?.user_id || null;

      const formData = new FormData(e.target);
      formData.append("created_by", created_by);
      if (file) {
        formData.append("image", file);
      }

      await axios.post(`${API}/api/sites`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("บันทึกสำเร็จ");
      navigate("/sites");
    } catch (err) {
      console.error("เพิ่มไซต์งานผิดพลาด:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-screen-sm mx-auto pb-24">
      {/* Navigation Bar */}
      <div className="flex items-center gap-3 p-4 bg-blue-500 text-white">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-blue-600"
        >
          ←
        </button>
        <h1 className="text-lg font-bold">เพิ่มไซต์งานใหม่</h1>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 space-y-3">
        <input
          name="site_name"
          placeholder="ชื่อไซต์งาน"
          required
          className="w-full border rounded p-2"
        />
        <input
          name="site_address"
          placeholder="ที่อยู่ไซต์งาน"
          required
          className="w-full border rounded p-2"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="date"
            name="start_date"
            required
            className="w-full border rounded p-2"
          />
          <input
            type="date"
            name="end_date"
            required
            className="w-full border rounded p-2"
          />
        </div>

        <input
          type="number"
          name="budget"
          placeholder="งบประมาณ"
          className="w-full border rounded p-2"
        />
        <textarea
          name="description"
          placeholder="รายละเอียด"
          className="w-full border rounded p-2"
        />

        <select
          name="status"
          className="w-full border rounded p-2"
          defaultValue="Planned"
        >
          <option value="Planned">Planned</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        {/* File Upload */}
        <div>
          <label className="block mb-1 font-medium">
            แนบรูปไซต์งาน (หน้าปก)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {loading ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </form>
    </div>
  );
}
