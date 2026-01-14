// pages/HistoryLogPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function HistoryLogPage() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    userId: "",
    module: "",
    actionType: "",
    startDate: "",
    endDate: "",
    search: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [logChanges, setLogChanges] = useState([]);

  const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : "";
  };

  /* =====================================================
     📋 Fetch logs
  ===================================================== */
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");

      const queryParams = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          queryParams.append(key, value);
        }
      });

      const res = await axios.get(
        `${API_URL}/history-log?${queryParams.toString()}`,
        {
          headers: { Authorization: getToken() },
        }
      );

      if (res.data?.success) {
        setLogs(res.data.logs || []);
        setPagination(res.data.pagination || pagination);
      } else {
        setLogs([]);
        setPagination({
          page: 1,
          limit: filters.limit,
          total: 0,
          totalPages: 1,
        });
      }
    } catch (error) {
      console.error("❌ Lỗi khi tải logs:", error);
      setMessage("❌ Không thể tải danh sách lịch sử.");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  /* =====================================================
     📊 Fetch stats (lọc theo khoảng ngày)
  ===================================================== */
  const fetchStats = useCallback(async () => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);

      const res = await axios.get(
        `${API_URL}/history-log/stats?${queryParams.toString()}`,
        {
          headers: { Authorization: getToken() },
        }
      );

      if (res.data?.success) {
        setStats(res.data.stats);
      } else {
        setStats(null);
      }
    } catch (error) {
      console.error("❌ Lỗi khi tải thống kê:", error);
      setStats(null);
    }
  }, [filters.startDate, filters.endDate]);

  /* =====================================================
     🔍 View detail
  ===================================================== */
  const handleViewDetail = async (logId) => {
    try {
      const res = await axios.get(`${API_URL}/history-log/${logId}`, {
        headers: { Authorization: getToken() },
      });

      if (res.data?.success) {
        setSelectedLog(res.data.log);
        setLogChanges(res.data.changes || []);
        setShowDetailModal(true);
      } else {
        setMessage("❌ Không thể tải chi tiết log.");
      }
    } catch (error) {
      console.error("❌ Lỗi khi xem chi tiết:", error);
      setMessage("❌ Không thể tải chi tiết log.");
    }
  };

  /* =====================================================
     📤 Export to Excel
  ===================================================== */
  const handleExport = async () => {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && key !== "page" && key !== "limit") {
          queryParams.append(key, value);
        }
      });

      const res = await axios.get(
        `${API_URL}/history-log/export?${queryParams.toString()}`,
        {
          headers: { Authorization: getToken() },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `history-log-${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage("✅ Xuất Excel thành công!");
    } catch (error) {
      console.error("❌ Lỗi khi xuất Excel:", error);
      setMessage("❌ Không thể xuất Excel.");
    }
  };

  /* =====================================================
     🎬 Init + khi filters đổi
  ===================================================== */
  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, [fetchLogs, fetchStats]);

  /* =====================================================
     🎨 Badge màu theo action_type
  ===================================================== */
  const getActionTypeBadge = (actionType) => {
    const colors = {
      CREATE: "bg-green-100 text-green-800",
      UPDATE: "bg-blue-100 text-blue-800",
      DELETE: "bg-red-100 text-red-800",
      VIEW: "bg-gray-100 text-gray-800",
      LOGIN: "bg-purple-100 text-purple-800",
      LOGOUT: "bg-yellow-100 text-yellow-800",
      APPROVE: "bg-teal-100 text-teal-800",
      REJECT: "bg-orange-100 text-orange-800",
      EXPORT: "bg-indigo-100 text-indigo-800",
    };
    return colors[actionType] || "bg-gray-100 text-gray-800";
  };

  const handleSearchClick = () => {
    setFilters((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const handleReset = () => {
    setFilters({
      page: 1,
      limit: 20,
      userId: "",
      module: "",
      actionType: "",
      startDate: "",
      endDate: "",
      search: "",
    });
  };

  /* =====================================================
     🎨 RENDER
  ===================================================== */
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">📜 Lịch sử Hệ thống</h1>
        <p className="text-gray-600 mt-1">
          Theo dõi mọi thao tác trong hệ thống (admin & POS)
        </p>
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

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-sm text-gray-500">Tổng số logs</div>
            <div className="text-2xl font-bold text-blue-600">
              {stats.total || 0}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-sm text-gray-500">Hành động nhiều nhất</div>
            <div className="text-xl font-bold text-green-600">
              {stats.by_action_type?.[0]?.action_type || "N/A"}
            </div>
            <div className="text-xs text-gray-400">
              {stats.by_action_type?.[0]?.count || 0} lần
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-sm text-gray-500">Module hoạt động nhất</div>
            <div className="text-xl font-bold text-purple-600">
              {stats.by_module?.[0]?.module || "N/A"}
            </div>
            <div className="text-xs text-gray-400">
              {stats.by_module?.[0]?.count || 0} lần
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-sm text-gray-500">User hoạt động nhất</div>
            <div className="text-xl font-bold text-orange-600">
              {stats.by_user?.[0]?.user_name || "N/A"}
            </div>
            <div className="text-xs text-gray-400">
              {stats.by_user?.[0]?.count || 0} lần
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-3">🔍 Bộ lọc</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Tìm kiếm (hành động / mô tả / tên)..."
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          />
          <input
            type="number"
            min="1"
            placeholder="User ID"
            value={filters.userId}
            onChange={(e) =>
              setFilters({ ...filters, userId: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          />
          <select
            value={filters.module}
            onChange={(e) =>
              setFilters({ ...filters, module: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          >
            <option value="">-- Tất cả Module --</option>
            <option value="auth">Xác thực</option>
            <option value="products">Sản phẩm</option>
            <option value="orders">Đơn hàng</option>
            <option value="users">Nhân viên</option>
            <option value="inventory">Kho</option>
            <option value="attendance">Chấm công</option>
            <option value="salary">Lương</option>
            <option value="permissions">Phân quyền</option>
            <option value="shifts">Ca làm</option>
            <option value="loyalty_settings">Điểm tích lũy</option>
          </select>
          <select
            value={filters.actionType}
            onChange={(e) =>
              setFilters({ ...filters, actionType: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          >
            <option value="">-- Loại hành động --</option>
            <option value="CREATE">Tạo mới</option>
            <option value="UPDATE">Cập nhật</option>
            <option value="DELETE">Xóa</option>
            <option value="VIEW">Xem</option>
            <option value="LOGIN">Đăng nhập</option>
            <option value="LOGOUT">Đăng xuất</option>
            <option value="EXPORT">Xuất dữ liệu</option>
          </select>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters({ ...filters, startDate: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters({ ...filters, endDate: e.target.value, page: 1 })
            }
            className="border rounded px-3 py-2"
          />
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleSearchClick}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            🔍 Tìm kiếm
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            🔄 Reset
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            📤 Xuất Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Thời gian
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Người dùng
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Module
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Loại
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Hành động / Mô tả
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">IP</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Thiết bị
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    ⏳ Đang tải...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{log.id}</td>
                    <td className="px-4 py-3 text-sm">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString("vi-VN")
                        : ""}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium">
                        {log.user_name || "N/A"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {log.user_role || ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                        {log.module || "N/A"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getActionTypeBadge(
                          log.action_type
                        )}`}
                      >
                        {log.action_type || ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate">
                      {log.description || log.action || ""}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {log.ip_address || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          log.device === "ADMIN"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {log.device || "N/A"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleViewDetail(log.id)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        👁️ Xem
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 bg-gray-50 flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Trang {pagination.page} / {pagination.totalPages} (
              {pagination.total} logs)
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.max(1, prev.page - 1),
                  }))
                }
                disabled={pagination.page === 1}
                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
              >
                ← Trước
              </button>
              <button
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.min(pagination.totalPages, prev.page + 1),
                  }))
                }
                disabled={pagination.page === pagination.totalPages}
                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
              >
                Sau →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">
                  📋 Chi tiết Log #{selectedLog.id}
                </h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Người dùng</div>
                    <div className="font-medium">
                      {selectedLog.user_name || "N/A"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {selectedLog.user_role || ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Thời gian</div>
                    <div className="font-medium">
                      {selectedLog.created_at
                        ? new Date(
                            selectedLog.created_at
                          ).toLocaleString("vi-VN")
                        : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Module</div>
                    <span className="px-2 py-1 bg-gray-100 rounded text-sm">
                      {selectedLog.module || "N/A"}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Loại hành động</div>
                    <span
                      className={`px-2 py-1 rounded text-sm ${getActionTypeBadge(
                        selectedLog.action_type
                      )}`}
                    >
                      {selectedLog.action_type || ""}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">IP Address</div>
                    <div className="font-medium">
                      {selectedLog.ip_address || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Thiết bị</div>
                    <div className="font-medium">
                      {selectedLog.device || "N/A"}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-500 mb-1">Hành động</div>
                  <div className="p-3 bg-gray-50 rounded">
                    {selectedLog.action || ""}
                  </div>
                </div>

                {selectedLog.description && (
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Mô tả</div>
                    <div className="p-3 bg-gray-50 rounded">
                      {selectedLog.description}
                    </div>
                  </div>
                )}

                {selectedLog.user_agent && (
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Trình duyệt</div>
                    <div className="p-3 bg-gray-50 rounded text-xs break-all">
                      {selectedLog.user_agent}
                    </div>
                  </div>
                )}

                {logChanges.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 mb-2">🔄 Thay đổi</div>
                    <div className="border rounded">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left">Trường</th>
                            <th className="px-3 py-2 text-left">Giá trị cũ</th>
                            <th className="px-3 py-2 text-left">Giá trị mới</th>
                          </tr>
                        </thead>
                        <tbody>
                          {logChanges.map((change, idx) => (
                            <tr key={idx} className="border-t">
                              <td className="px-3 py-2 font-medium">
                                {change.field}
                              </td>
                              <td className="px-3 py-2 text-red-600 break-all">
                                {JSON.stringify(change.old_value)}
                              </td>
                              <td className="px-3 py-2 text-green-600 break-all">
                                {JSON.stringify(change.new_value)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
