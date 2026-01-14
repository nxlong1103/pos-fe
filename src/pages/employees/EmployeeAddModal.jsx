import React, { useState, useEffect } from "react";
import employeeApi from "../../services/employeeApi";

export default function EmployeeAddModal({ onClose, onAdded }) {
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    role_id: "",
    employment_type: "full-time",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await employeeApi.getRoles();
      setRoles(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi tải danh sách chức vụ:", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.password || !form.role_id) {
      alert("⚠️ Vui lòng nhập đầy đủ thông tin bắt buộc!");
      return;
    }

    try {
      const res = await employeeApi.add(form);
      setMessage(res.data.message);

      if (onAdded) onAdded();

      setTimeout(onClose, 1000);
    } catch (err) {
        console.error("❌ API error:", err);
        const msg = err.response?.data?.message || "❌ Không thể thêm nhân viên!";
        setMessage(msg);
    }

  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-[480px] border-2 border-gray-400">

        <h2 className="text-xl font-semibold mb-4 text-center">👤 Thêm nhân viên mới</h2>

        <label className="block font-medium">Họ và tên:</label>
        <input name="name" value={form.name} onChange={handleChange} className="border w-full p-2 mb-3" />

        <label className="block font-medium">Số điện thoại:</label>
        <input name="phone" value={form.phone} onChange={handleChange} className="border w-full p-2 mb-3" />

        <label className="block font-medium">Email:</label>
        <input name="email" value={form.email} onChange={handleChange} className="border w-full p-2 mb-3" />

        <label className="block font-medium">Mật khẩu:</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} className="border w-full p-2 mb-3" />

        <label className="block font-medium">Chức vụ:</label>
        <select name="role_id" value={form.role_id} onChange={handleChange} className="border w-full p-2 mb-3">
          <option value="">-- Chọn chức vụ --</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>

        <label className="block font-medium">Hình thức làm việc:</label>
        <select name="employment_type" value={form.employment_type} onChange={handleChange} className="border w-full p-2 mb-3">
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
        </select>

        {/* ❌ ĐÃ XÓA input base_salary */}

        {message && (
          <div className={`mt-3 p-2 rounded border ${
            message.startsWith("✅")
              ? "bg-green-100 border-green-400 text-green-700"
              : "bg-red-100 border-red-400 text-red-700"
          }`}>
            {message}
          </div>
        )}

        <div className="flex justify-end gap-3 mt-5">
          <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
            Lưu
          </button>
          <button onClick={onClose} className="bg-gray-400 text-white px-4 py-2 rounded-lg">
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
}
