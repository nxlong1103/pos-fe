import React, { useEffect, useState, useCallback } from "react";
import employeeApi from "../../services/employeeApi";
import EmployeeAddModal from "./EmployeeAddModal";
import EmployeeDetailModal from "./EmployeeDetailModal";
import EmployeeEditModal from "./EmployeeEditModal";

export default function EmployeePage() {
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterRole, setFilterRole] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailId, setShowDetailId] = useState(null);
  const [showEditId, setShowEditId] = useState(null);

  /* =====================================================
     🧑‍💼 Lấy danh sách nhân viên
  ===================================================== */
  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await employeeApi.getAll();
      setEmployees(res.data || []);
    } catch (error) {
      console.error("❌ Lỗi khi tải danh sách nhân viên:", error);
      setMessage("❌ Không thể tải danh sách nhân viên.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* =====================================================
     🧩 Lấy danh sách chức vụ từ DB
  ===================================================== */
  const fetchRoles = useCallback(async () => {
    try {
      const res = await employeeApi.getRoles();
      setRoles(res.data || []);
    } catch (err) {
      console.error("❌ Lỗi khi tải danh sách chức vụ:", err);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
    fetchRoles();
  }, [fetchEmployees, fetchRoles]);

  /* =====================================================
     🗑️ Xóa nhân viên
  ===================================================== */
  const handleDelete = async (id) => {
    if (!window.confirm(`Bạn có chắc muốn xóa nhân viên #${id}?`)) return;
    try {
      await employeeApi.delete(id);
      setMessage(`🗑️ Đã xóa nhân viên #${id}.`);
      fetchEmployees();
    } catch (err) {
      console.error("❌ Lỗi khi xóa nhân viên:", err);
      setMessage("❌ Không thể xóa nhân viên.");
    }
  };

  /* =====================================================
     🔎 Bộ lọc tìm kiếm
  ===================================================== */
  const filteredEmployees = employees
    .filter((e) => {
      const keyword = search.toLowerCase();
      return (
        e.name?.toLowerCase().includes(keyword) ||
        e.phone?.includes(keyword) ||
        e.email?.toLowerCase().includes(keyword)
      );
    })
    .filter(
      (e) =>
        !filterType ||
        e.employment_type === filterType // đúng field backend
    )
    .filter((e) => !filterStatus || e.status === filterStatus)
    .filter((e) => !filterRole || e.role_name === filterRole);

  /* =====================================================
     📄 Phân trang
  ===================================================== */
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const resetFilters = () => {
    setSearch("");
    setFilterType("");
    setFilterStatus("");
    setFilterRole("");
    setCurrentPage(1);
  };

  /* =====================================================
     🧾 Hiển thị trạng thái & loại nhân viên
  ===================================================== */
  const getTypeLabel = (type) => {
    if (type === "full-time") return "Full-time";
    if (type === "part-time") return "Part-time";
    return "—";
  };

  const getStatusLabel = (status) => {
    return status === "active" ? "🟢 Đang làm" : "⚫ Nghỉ việc";
  };

  const getStatusColor = (status) => {
    return status === "active"
      ? "bg-green-100 text-green-700 border-green-400"
      : "bg-gray-100 text-gray-700 border-gray-300";
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen mt-16 animate-fadeIn">
      {/* 🔹 Tiêu đề */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          👨‍🍳 Quản lý nhân viên
        </h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white px-5 py-2 rounded-lg text-sm font-semibold shadow-md"
        >
          ➕ Thêm nhân viên
        </button>
      </div>

      {/* 🔹 Thông báo */}
      {message && (
        <div
          className={`mb-5 px-4 py-3 rounded-lg text-sm font-semibold border transition ${
            message.includes("✅") || message.includes("🗑️")
              ? "bg-green-50 text-green-800 border-green-400"
              : "bg-red-50 text-red-700 border-red-400"
          }`}
        >
          {message}
        </div>
      )}

      {/* 🔍 Bộ lọc */}
      <div className="bg-white p-5 rounded-xl shadow-md border-2 border-gray-300 mb-5">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="🔍 Tìm theo tên, SĐT, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border-2 border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-blue-400 focus:border-blue-500 transition"
          />

          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-blue-400 focus:border-blue-500 transition"
          >
            <option value="">-- Chức vụ --</option>
            {roles.map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-blue-400 focus:border-blue-500 transition"
          >
            <option value="">-- Loại nhân viên --</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-blue-400 focus:border-blue-500 transition"
          >
            <option value="">-- Trạng thái --</option>
            <option value="active">Đang làm</option>
            <option value="inactive">Nghỉ việc</option>
          </select>

          <button
            onClick={resetFilters}
            className="bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 border-2 border-gray-400 font-medium transition"
          >
            🧹 Làm mới
          </button>
        </div>
      </div>

      {/* 📋 Bảng danh sách nhân viên */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-4">
        <h2 className="text-lg font-semibold mb-3 border-b-2 border-gray-200 pb-2 flex items-center gap-2">
          📋 Danh sách nhân viên ({filteredEmployees.length})
        </h2>

        {loading ? (
          <p className="text-gray-500 italic text-center py-4">
            ⏳ Đang tải dữ liệu...
          </p>
        ) : filteredEmployees.length === 0 ? (
          <p className="text-gray-500 italic text-center py-4">
            Không có nhân viên nào.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-2 border-gray-300 rounded-lg">
              <thead className="bg-gray-200 border-2 border-gray-300">
                <tr>
                  <th className="border-2 px-2 py-2 text-center">#</th>
                  <th className="border-2 px-2 py-2 text-left">Avatar</th>
                  <th className="border-2 px-2 py-2 text-left">Họ và tên</th>
                  <th className="border-2 px-2 py-2 text-left">SĐT</th>
                  <th className="border-2 px-2 py-2 text-left">Email</th>
                  <th className="border-2 px-2 py-2 text-left">Chức vụ</th>
                  <th className="border-2 px-2 py-2 text-center">Loại</th>
                  <th className="border-2 px-2 py-2 text-right">Lương</th>
                  <th className="border-2 px-2 py-2 text-center">Trạng thái</th>
                  <th className="border-2 px-2 py-2 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEmployees.map((e, index) => (
                  <tr
                    key={e.id}
                    className="hover:bg-gray-50 transition-colors border-b border-gray-200"
                  >
                    <td className="border px-2 py-2 text-center">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="border px-2 py-2 text-center">
                      <img
                        src={
                          e.avatar ||
                          "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                        }
                        alt="avatar"
                        className="w-10 h-10 rounded-full object-cover mx-auto border"
                      />
                    </td>
                    <td className="border px-2 py-2 font-medium text-gray-800">
                      {e.name}
                    </td>
                    <td className="border px-2 py-2">{e.phone}</td>
                    <td className="border px-2 py-2">{e.email || "—"}</td>
                    <td className="border px-2 py-2">{e.role_name || "—"}</td>
                    <td className="border px-2 py-2 text-center">
                      {getTypeLabel(e.employment_type)}
                    </td>
                    <td className="border px-2 py-2 text-right text-blue-700 font-semibold">
                      {e.base_salary
                        ? e.employment_type === "part-time"
                          ? `${e.base_salary.toLocaleString()} ₫/giờ`
                          : `${e.base_salary.toLocaleString()} ₫/tháng`
                        : "—"}
                    </td>
                    <td className="border px-2 py-2 text-center">
                      <span
                        className={`px-3 py-1 text-xs rounded-full border font-semibold ${getStatusColor(
                          e.status
                        )}`}
                      >
                        {getStatusLabel(e.status)}
                      </span>
                    </td>
                    <td className="border px-2 py-2 text-center space-x-2">
                      <button
                        onClick={() => setShowDetailId(e.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        👁 Xem
                      </button>
                      <button
                        onClick={() => setShowEditId(e.id)}
                        className="text-yellow-600 hover:text-yellow-800 font-medium"
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        🗑 Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 📄 Phân trang */}
        {filteredEmployees.length > itemsPerPage && (
          <div className="flex justify-center items-center gap-2 mt-5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
              ← Trước
            </button>
            <span className="text-sm font-medium text-gray-700">
              Trang {currentPage}/{totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(p + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
              Sau →
            </button>
          </div>
        )}
      </div>

      {/* 🧩 Modals */}
      {showAddModal && (
        <EmployeeAddModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchEmployees}
          roles={roles}
        />
      )}
      {showDetailId && (
        <EmployeeDetailModal
          id={showDetailId}
          onClose={() => setShowDetailId(null)}
        />
      )}
      {showEditId && (
        <EmployeeEditModal
          id={showEditId}
          onClose={() => setShowEditId(null)}
          onSuccess={fetchEmployees}
          roles={roles}
        />
      )}
    </div>
  );
}
