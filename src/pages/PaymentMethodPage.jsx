import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function PaymentMethodPage() {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingMethod, setEditingMethod] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    type: "cash",
    note: "",
  });

  /* =====================================================
     🔐 Get token
  ===================================================== */
  const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : "";
  };

  /* =====================================================
     📋 Fetch payment methods
  ===================================================== */
  const fetchMethods = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${API_URL}/payment-methods?includeInactive=true`,
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMethods(res.data.methods);
      }
    } catch (error) {
      setMessage("❌ Không thể tải danh sách phương thức thanh toán");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  /* =====================================================
     ➕ Create / Update
  ===================================================== */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      setMessage("❌ Tên phương thức không được để trống");
      return;
    }

    try {
      setLoading(true);

      if (editingMethod) {
        const res = await axios.put(
          `${API_URL}/payment-methods/${editingMethod.id}`,
          formData,
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Cập nhật phương thức thành công!");
          fetchMethods();
          closeModal();
        }
      } else {
        const res = await axios.post(
          `${API_URL}/payment-methods`,
          formData,
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Thêm phương thức mới thành công!");
          fetchMethods();
          closeModal();
        }
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     ✏️ Edit
  ===================================================== */
  const handleEdit = (method) => {
    setEditingMethod(method);
    setFormData({
      name: method.name,
      type: method.type,
      note: method.note || "",
    });
    setShowModal(true);
  };

  /* =====================================================
     🔄 Toggle active status
  ===================================================== */
  const handleToggle = async (id) => {
    try {
      const res = await axios.patch(
        `${API_URL}/payment-methods/${id}/toggle`,
        {},
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage(res.data.message);
        fetchMethods();
      }
    } catch {
      setMessage("❌ Không thể thay đổi trạng thái");
    }
  };

  /* =====================================================
     🗑️ Delete
  ===================================================== */
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xác nhận xóa phương thức "${name}"?`)) return;

    try {
      const res = await axios.delete(
        `${API_URL}/payment-methods/${id}`,
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage("✅ Xóa phương thức thanh toán thành công!");
        fetchMethods();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Không thể xóa");
    }
  };

  /* =====================================================
     Close modal
  ===================================================== */
  const closeModal = () => {
    setShowModal(false);
    setEditingMethod(null);
    setFormData({ name: "", type: "cash", note: "" });
  };

  /* =====================================================
     🎨 Type badge
  ===================================================== */
  const getTypeBadge = (type) => {
    const badges = {
      cash: { color: "bg-green-100 text-green-800", text: "Tiền mặt" },
      bank: { color: "bg-blue-100 text-blue-800", text: "Ngân hàng" },
      ewallet: { color: "bg-purple-100 text-purple-800", text: "Ví điện tử" },
    };
    return badges[type] || badges.cash;
  };

  /* =====================================================
     🎨 Render
  ===================================================== */
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            💳 Phương thức Thanh toán
          </h1>
          <p className="text-gray-600 mt-1">
            Quản lý các phương thức thanh toán
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          ➕ Thêm phương thức
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            message.includes("❌")
              ? "bg-red-100 text-red-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Tên</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Loại</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">
                Trạng thái
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold">
                Ghi chú
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold">
                Thao tác
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-gray-500">
                  ⏳ Đang tải...
                </td>
              </tr>
            ) : methods.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-gray-500">
                  Chưa có phương thức thanh toán nào
                </td>
              </tr>
            ) : (
              methods.map((method) => (
                <tr key={method.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{method.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">
                    {method.name}
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        getTypeBadge(method.type).color
                      }`}
                    >
                      {getTypeBadge(method.type).text}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => handleToggle(method.id)}
                      className={`px-3 py-1 rounded text-xs font-medium ${
                        method.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {method.is_active ? "✅ Hoạt động" : "⏸ Tạm ngừng"}
                    </button>
                  </td>

                  {/* Note */}
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {method.note || "-"}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(method)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        ✏️ Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(method.id, method.name)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        🗑 Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Create / Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingMethod ? "✏️ Sửa phương thức" : "➕ Thêm phương thức"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Tên phương thức *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                  placeholder="VD: Momo, Vietcombank..."
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Loại *</label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="cash">Tiền mặt</option>
                  <option value="bank">Ngân hàng</option>
                  <option value="ewallet">Ví điện tử</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Ghi chú</label>
                <textarea
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                  rows="3"
                  placeholder="VD: tài khoản phụ"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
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
