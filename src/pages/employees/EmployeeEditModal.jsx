import React, { useState, useEffect } from "react";
import employeeApi from "../../services/employeeApi";

export default function EmployeeEditModal({ id, onClose, onSuccess, roles }) {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isPasswordMode, setIsPasswordMode] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await employeeApi.getById(id);
        setForm(res.data);
      } catch (err) {
        console.error("❌ Lỗi tải nhân viên:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");

    const updatePayload = {
      name: form.name,
      phone: form.phone,
      email: form.email,
      role_id: form.role_id,
      employment_type: form.employment_type,
      status: form.status,
    };

    try {
      await employeeApi.update(id, updatePayload);
      setMessage("✅ Cập nhật thông tin thành công!");
      onSuccess();
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      console.error("❌ Lỗi cập nhật:", err);
      const msg = err.response?.data?.message || "❌ Không thể cập nhật nhân viên.";
      setMessage(msg);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!form.new_password) return setMessage("⚠️ Vui lòng nhập mật khẩu mới!");

    try {
      await employeeApi.changePassword(id, { newPassword: form.new_password });
      setMessage("✅ Đổi mật khẩu thành công!");
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      console.error("❌ Lỗi đổi mật khẩu:", err);
      setMessage("❌ Không thể đổi mật khẩu.");
    }
  };

  if (loading || !form)
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center text-white z-50">
        <div className="bg-gray-800 px-6 py-3 rounded-lg border border-gray-600">
          ⏳ Đang tải dữ liệu...
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 px-4 animate-fadeIn">
      <div className="bg-white border-2 border-gray-400 rounded-xl shadow-2xl w-full max-w-md relative overflow-hidden">

        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-lg font-bold"
        >
          ✖
        </button>

        <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 text-white text-center py-4 border-b border-gray-300">
          <h2 className="text-xl font-bold tracking-wide">
            {isPasswordMode ? "🔒 Đổi mật khẩu" : "✏️ Cập nhật nhân viên"}
          </h2>
        </div>

        <div className="p-6">

          {message && (
            <div
              className={`mb-4 px-4 py-2 rounded-lg text-sm font-medium text-center border ${
                message.includes("✅")
                  ? "bg-green-50 text-green-800 border-green-400"
                  : "bg-red-50 text-red-700 border-red-400"
              }`}
            >
              {message}
            </div>
          )}

          {!isPasswordMode ? (
            <form onSubmit={handleSave} className="space-y-4">

              <div>
                <label className="block font-semibold text-gray-700 mb-1">👤 Họ và tên</label>
                <input
                  name="name"
                  value={form.name || ""}
                  onChange={handleChange}
                  required
                  className="w-full border-2 border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block font-semibold text-gray-700 mb-1">📞 Số điện thoại</label>
                  <input
                    name="phone"
                    value={form.phone || ""}
                    onChange={handleChange}
                    required
                    className="w-full border-2 p-2 rounded-lg"
                  />
                </div>

                <div className="flex-1">
                  <label className="block font-semibold text-gray-700 mb-1">✉️ Email</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email || ""}
                    onChange={handleChange}
                    className="w-full border-2 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block font-semibold text-gray-700 mb-1">🏷️ Chức vụ</label>
                  <select
                    name="role_id"
                    value={form.role_id || ""}
                    onChange={handleChange}
                    className="w-full border-2 p-2 rounded-lg"
                  >
                    <option value="">-- Chọn chức vụ --</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block font-semibold text-gray-700 mb-1">🕒 Loại nhân viên</label>
                  <select
                    name="employment_type"
                    value={form.employment_type || "full-time"}
                    onChange={handleChange}
                    className="w-full border-2 p-2 rounded-lg"
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                  </select>
                </div>
              </div>

              {/* ❌ XÓA input base_salary */}
              
              <div>
                <label className="block font-semibold text-gray-700 mb-1">⚙️ Trạng thái</label>
                <select
                  name="status"
                  value={form.status || "active"}
                  onChange={handleChange}
                  className="w-full border-2 p-2 rounded-lg"
                >
                  <option value="active">🟢 Đang làm việc</option>
                  <option value="inactive">⚫ Nghỉ việc</option>
                </select>
              </div>

              <div className="flex justify-between mt-5 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setIsPasswordMode(true)}
                  className="text-blue-600 font-medium"
                >
                  🔒 Đổi mật khẩu
                </button>

                <div className="flex gap-2">
                  <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 rounded-lg">
                    ❌ Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg">
                    💾 Lưu thay đổi
                  </button>
                </div>
              </div>

            </form>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">

              <label className="block font-semibold">🔑 Mật khẩu mới</label>
              <input
                type="password"
                name="new_password"
                value={form.new_password || ""}
                onChange={handleChange}
                required
                className="w-full border-2 p-2 rounded-lg"
              />

              <div className="flex justify-between border-t pt-4">
                <button type="button" onClick={() => setIsPasswordMode(false)} className="px-4 py-2 bg-gray-300 rounded-lg">
                  ← Quay lại
                </button>

                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg">
                  💾 Lưu mật khẩu
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
}
