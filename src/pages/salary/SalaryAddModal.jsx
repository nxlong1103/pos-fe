import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { FaTimes, FaSearch, FaUserCheck } from "react-icons/fa";

export default function SalaryAddModal({ onClose, onSuccess }) {
  const [month, setMonth] = useState("");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axiosClient.get("/admin/users");
      // ✅ Lọc bỏ Admin
      const filtered = (Array.isArray(res.data) ? res.data : []).filter(
        (u) => u.role_name?.toLowerCase() !== "admin"
      );
      setUsers(filtered);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheck = (id) => {
    setSelectedUsers((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleCreate = async () => {
    if (!month) {
      alert("⚠️ Vui lòng chọn tháng tính lương!");
      return;
    }
    try {
      await axiosClient.post("/admin/salary/create", {
        month,
        userIds: selectedUsers,
      });
      alert("✅ Tạo bảng lương thành công!");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi tạo bảng lương!");
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search)
  );

  return (
    <div className="fixed inset-0 flex justify-center items-center z-[9999] bg-[rgba(255,255,255,0.3)] backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-300 w-[600px] max-h-[90vh] flex flex-col animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center border-b p-4 bg-gray-50 rounded-t-2xl">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <FaUserCheck /> Tạo bảng lương tháng
          </h2>
          <button onClick={onClose} className="text-gray-600 hover:text-red-600 transition">
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-3 overflow-auto">
          <label className="font-medium text-gray-700">Chọn tháng</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-1/2 focus:ring-2 focus:ring-blue-300"
          />

          <div className="flex items-center gap-2 mt-2">
            <FaSearch className="text-gray-500" />
            <input
              type="text"
              placeholder="Tìm nhân viên theo tên hoặc số điện thoại..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div className="mt-2 max-h-[300px] overflow-y-auto border border-gray-200 rounded-lg">
            {filtered.length === 0 ? (
              <p className="p-3 italic text-gray-500 text-center">
                Không tìm thấy nhân viên
              </p>
            ) : (
              filtered.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center gap-3 px-3 py-2 border-b cursor-pointer hover:bg-gray-100 transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(u.id)}
                    onChange={() => handleCheck(u.id)}
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{u.name}</p>
                    <p className="text-xs text-gray-500">
                      {u.phone} • {u.role_name}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100 transition"
          >
            Hủy
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Tạo bảng lương
          </button>
        </div>
      </div>
    </div>
  );
}
