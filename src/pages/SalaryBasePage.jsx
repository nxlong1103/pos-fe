import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function SalaryBasePage() {
  const [settings, setSettings] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSetting, setEditingSetting] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    role_id: "",
    employment_type: "full-time",
    salary_type: "monthly",
    base_amount: "",
    description: ""
  });

  /* =====================================================
     🔐 Get token
  ===================================================== */
  const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : "";
  };

  /* =====================================================
     💰 Format currency
  ===================================================== */
  const formatCurrency = (value) => {
    return `${Number(value || 0).toLocaleString("vi-VN")} ₫`;
  };

  /* =====================================================
     📋 Fetch roles
  ===================================================== */
  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API_URL}/users/roles`, {
        headers: { Authorization: getToken() }
      });
      setRoles(res.data);
    } catch (error) {
      console.error("❌ Lỗi khi tải chức vụ:", error);
    }
  };

  /* =====================================================
     📋 Fetch salary base settings
  ===================================================== */
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/salary-base-settings?includeInactive=true`, {
        headers: { Authorization: getToken() }
      });

      if (res.data.success) {
        setSettings(res.data.settings);
      }
    } catch (error) {
      console.error("❌ Lỗi khi tải cấu hình lương:", error);
      setMessage("❌ Không thể tải danh sách cấu hình lương cơ bản");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchSettings();
  }, []);

  /* =====================================================
     ➕ Create/Update salary base setting
  ===================================================== */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.role_id || !formData.employment_type || !formData.salary_type || !formData.base_amount) {
      setMessage("❌ Vui lòng điền đầy đủ thông tin");
      return;
    }

    // Validate base_amount is positive number
    if (isNaN(formData.base_amount) || Number(formData.base_amount) <= 0) {
      setMessage("❌ Mức lương cơ bản phải là số dương");
      return;
    }

    try {
      setLoading(true);

      if (editingSetting) {
        // Update
        const res = await axios.put(
          `${API_URL}/salary-base-settings/${editingSetting.id}`,
          formData,
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Cập nhật cấu hình lương cơ bản thành công!");
          fetchSettings();
          closeModal();
        }
      } else {
        // Create
        const res = await axios.post(
          `${API_URL}/salary-base-settings`,
          formData,
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Tạo cấu hình lương cơ bản thành công!");
          fetchSettings();
          closeModal();
        }
      }
    } catch (error) {
      console.error("❌ Lỗi:", error);
      setMessage(error.response?.data?.message || "❌ Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     ✏️ Open edit modal
  ===================================================== */
  const handleEdit = (setting) => {
    setEditingSetting(setting);
    setFormData({
      role_id: setting.role_id,
      employment_type: setting.employment_type,
      salary_type: setting.salary_type,
      base_amount: setting.base_amount,
      description: setting.description || ""
    });
    setShowModal(true);
  };

  /* =====================================================
     🔄 Toggle active status
  ===================================================== */
  const handleToggle = async (id) => {
    try {
      const res = await axios.patch(
        `${API_URL}/salary-base-settings/${id}/toggle`,
        {},
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage(res.data.message);
        fetchSettings();
      }
    } catch (error) {
      console.error("❌ Lỗi:", error);
      setMessage("❌ Không thể thay đổi trạng thái");
    }
  };

  /* =====================================================
     🗑️ Delete salary base setting
  ===================================================== */
  const handleDelete = async (id, roleName, employmentType) => {
    const typeText = employmentType === 'full-time' ? 'Full-time' : 'Part-time';
    if (!window.confirm(`Xác nhận xóa cấu hình "${roleName} - ${typeText}"?`)) return;

    try {
      const res = await axios.delete(
        `${API_URL}/salary-base-settings/${id}`,
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage("✅ Xóa cấu hình lương cơ bản thành công!");
        fetchSettings();
      }
    } catch (error) {
      console.error("❌ Lỗi:", error);
      setMessage(error.response?.data?.message || "❌ Không thể xóa cấu hình");
    }
  };

  /* =====================================================
     🚪 Close modal
  ===================================================== */
  const closeModal = () => {
    setShowModal(false);
    setEditingSetting(null);
    setFormData({
      role_id: "",
      employment_type: "full-time",
      salary_type: "monthly",
      base_amount: "",
      description: ""
    });
  };

  /* =====================================================
     🎨 Get type badges
  ===================================================== */
  const getEmploymentBadge = (type) => {
    const badges = {
      "full-time": { color: "bg-blue-100 text-blue-800", text: "Full-time" },
      "part-time": { color: "bg-purple-100 text-purple-800", text: "Part-time" }
    };
    return badges[type] || badges["full-time"];
  };

  const getSalaryTypeBadge = (type) => {
    const badges = {
      monthly: { color: "bg-green-100 text-green-800", text: "Theo tháng" },
      hourly: { color: "bg-orange-100 text-orange-800", text: "Theo giờ" }
    };
    return badges[type] || badges.monthly;
  };

  /* =====================================================
     🎨 RENDER
  ===================================================== */
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">💰 Thiết lập Lương Cơ bản</h1>
          <p className="text-gray-600 mt-1">Quản lý mức lương cơ bản theo chức vụ</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          ➕ Thêm cấu hình
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-4 p-4 rounded-lg ${
          message.includes("❌") ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
        }`}>
          {message}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Chức vụ</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Loại NV</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Loại lương</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Mức lương cơ bản</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Ghi chú</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
              <th className="px-4 py-3 text-center text-sm font-semibold">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center py-8 text-gray-500">
                  ⏳ Đang tải...
                </td>
              </tr>
            ) : settings.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-8 text-gray-500">
                  Chưa có cấu hình lương cơ bản nào
                </td>
              </tr>
            ) : (
              settings.map((setting) => (
                <tr key={setting.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{setting.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">{setting.role_name}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${getEmploymentBadge(setting.employment_type).color}`}>
                      {getEmploymentBadge(setting.employment_type).text}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${getSalaryTypeBadge(setting.salary_type).color}`}>
                      {getSalaryTypeBadge(setting.salary_type).text}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-blue-600">
                    {formatCurrency(setting.base_amount)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {setting.description || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => handleToggle(setting.id)}
                      className={`px-3 py-1 rounded text-xs font-medium ${
                        setting.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {setting.is_active ? "✅ Hoạt động" : "⏸️ Tạm ngừng"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(setting)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(setting.id, setting.role_name, setting.employment_type)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        🗑️ Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingSetting ? "✏️ Sửa cấu hình lương" : "➕ Thêm cấu hình lương mới"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Chức vụ *</label>
                <select
                  value={formData.role_id}
                  onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  required
                  disabled={loading}
                >
                  <option value="">-- Chọn chức vụ --</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Loại nhân viên *</label>
                <select
                  value={formData.employment_type}
                  onChange={(e) => {
                    const newEmploymentType = e.target.value;
                    // Auto-set salary_type based on employment_type
                    const newSalaryType = newEmploymentType === "part-time" ? "hourly" : "monthly";
                    setFormData({ 
                      ...formData, 
                      employment_type: newEmploymentType,
                      salary_type: newSalaryType
                    });
                  }}
                  className="w-full border rounded px-3 py-2"
                  required
                  disabled={loading}
                >
                  <option value="full-time">Full-time (Toàn thời gian)</option>
                  <option value="part-time">Part-time (Bán thời gian)</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Loại lương *</label>
                <select
                  value={formData.salary_type}
                  onChange={(e) => setFormData({ ...formData, salary_type: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  required
                  disabled={loading}
                >
                  <option value="monthly">Theo tháng</option>
                  <option value="hourly">Theo giờ</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Mức lương cơ bản * {formData.salary_type === 'monthly' ? '(VNĐ/tháng)' : '(VNĐ/giờ)'}
                </label>
                <input
                  type="number"
                  value={formData.base_amount}
                  onChange={(e) => setFormData({ ...formData, base_amount: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  placeholder={formData.salary_type === 'monthly' ? "VD: 6000000" : "VD: 30000"}
                  min="0"
                  step="1000"
                  required
                  disabled={loading}
                />
                {formData.base_amount && (
                  <p className="text-xs text-gray-500 mt-1">
                    = {formatCurrency(formData.base_amount)}
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Ghi chú</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  rows="3"
                  placeholder="Ghi chú thêm..."
                  disabled={loading}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                  disabled={loading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
