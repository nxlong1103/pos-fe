import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";


export default function CustomerPage() {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [minPoints, setMinPoints] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");

  // Detail Modal
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [pointsHistory, setPointsHistory] = useState([]);
  const [pointsSummary, setPointsSummary] = useState(null);

  // Adjust Points Modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustPoints, setAdjustPoints] = useState("");
  const [adjustDescription, setAdjustDescription] = useState("");

  /* =====================================================
        📋 Fetch customers
  ===================================================== */
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const params = {
        page: currentPage,
        limit: 20,
        sortBy,
        sortOrder,
      };

      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (minPoints) params.minPoints = minPoints;

      const res = await axiosClient.get("/admin/customers", { params });

      setCustomers(res.data.customers || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotalCustomers(res.data.pagination?.total || 0);
    } catch (error) {
      console.error("❌ Lỗi khi tải khách hàng:", error);
      setMessage("❌ Không thể tải danh sách khách hàng");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axiosClient.get("/admin/customers/stats");
      setStats(res.data);
    } catch (error) {
      console.error("❌ Lỗi khi tải thống kê:", error);
    }
  };

  const fetchCustomerDetail = async (customerId) => {
    try {
      setLoading(true);

      const res = await axiosClient.get(`/admin/customers/${customerId}`);
      setSelectedCustomer(res.data);

      await fetchCustomerOrders(customerId);
      await fetchPointsHistory(customerId);

      setShowDetailModal(true);
    } catch (error) {
      console.error("❌ Lỗi khi tải chi tiết khách hàng:", error);
      setMessage("❌ Không thể tải thông tin khách hàng");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
       📦 Fetch customer orders (ĐÃ FIX FIELD)
  ===================================================== */
  const fetchCustomerOrders = async (customerId) => {
    try {
      const res = await axiosClient.get(
        `/admin/customers/${customerId}/orders`,
        { params: { page: 1, limit: 50 } }
      );

      setOrders(res.data.orders || []);
    } catch (error) {
      console.error("❌ Lỗi khi tải đơn hàng:", error);
      setOrders([]);
    }
  };

  /* =====================================================
        💎 Fetch points history (ĐÃ FIX)
  ===================================================== */
  const fetchPointsHistory = async (customerId) => {
    try {
      const res = await axiosClient.get(
        `/admin/customers/${customerId}/points-history`,
        { params: { page: 1, limit: 50 } }
      );

      setPointsHistory(res.data.history || []);
      setPointsSummary(res.data.summary || null);
    } catch (error) {
      console.error("❌ Lỗi khi tải lịch sử điểm:", error);
      setPointsHistory([]);
      setPointsSummary(null);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString("vi-VN");
  };

  const formatDateOnly = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getPaymentBadge = (method) => {
    const colors = {
      cash: "bg-green-100 text-green-800",
      momo: "bg-pink-100 text-pink-800",
      banking: "bg-purple-100 text-purple-800",
      card: "bg-blue-100 text-blue-800",
    };
    return colors[method] || "bg-gray-100 text-gray-700";
  };

  const getStatusBadge = (status) => {
    const colors = {
      paid: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      cancelled: "bg-red-100 text-red-800",
    };
    const labels = {
      paid: "Đã thanh toán",
      pending: "Chờ",
      cancelled: "Hủy",
    };
    return { color: colors[status] || "", label: labels[status] || status };
  };

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, sortBy, sortOrder]);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="p-6">
      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-2">Quản lý Khách hàng</h1>
      <p className="text-gray-600 mb-6">Xem thông tin và quản lý khách hàng</p>

      {message && (
        <div
          className={`mb-4 p-4 rounded ${
            message.includes("✅")
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* STATS */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Tổng khách hàng</div>
            <div className="text-2xl font-bold text-blue-600">
              {stats.overview.total_customers}
            </div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Tổng doanh thu</div>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.overview.total_revenue)}
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Tổng đơn hàng</div>
            <div className="text-2xl font-bold text-purple-600">
              {stats.overview.total_orders}
            </div>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Tổng điểm đã tích</div>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.overview.total_points.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* TABLE khách hàng */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                ID
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Tên
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                SĐT
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Điểm
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Tổng chi
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Đơn
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Ngày tạo
              </th>
              <th className="px-4 py-2 text-left text-xs text-gray-500 uppercase">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-4 py-2">{c.id}</td>
                  <td className="px-4 py-2">{c.name}</td>
                  <td className="px-4 py-2">{c.phone}</td>
                  <td className="px-4 py-2 text-yellow-600 font-bold">
                    {c.points} 💎
                  </td>
                  <td className="px-4 py-2">{formatCurrency(c.total_spent)}</td>
                  <td className="px-4 py-2">{c.order_count}</td>
                  <td className="px-4 py-2">{formatDateOnly(c.created_at)}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => fetchCustomerDetail(c.id)}
                      className="text-blue-600 hover:underline"
                    >
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* ============== PHẦN 2: DETAIL MODAL ============== */}
      {showDetailModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {/* HEADER */}
            <div className="p-6 border-b flex justify-between">
              <div>
                <h2 className="text-2xl font-bold">{selectedCustomer.name}</h2>
                <p className="text-gray-600">{selectedCustomer.phone}</p>

                <div className="flex gap-4 text-sm mt-1">
                  <span>
                    Điểm:{" "}
                    <b className="text-yellow-600">
                      {selectedCustomer.points} 💎
                    </b>
                  </span>
                  <span>
                    Tổng chi:{" "}
                    <b className="text-green-600">
                      {formatCurrency(selectedCustomer.total_spent)}
                    </b>
                  </span>
                  <span>
                    Đơn hàng: <b>{selectedCustomer.order_count}</b>
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ✕
              </button>
            </div>

            {/* TAB */}
            <div className="border-b flex">
              <button
                onClick={() => setActiveTab("orders")}
                className={`px-6 py-3 ${
                  activeTab === "orders"
                    ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                    : "text-gray-500"
                }`}
              >
                📦 Lịch sử mua hàng ({orders.length})
              </button>

              <button
                onClick={() => setActiveTab("points")}
                className={`px-6 py-3 ${
                  activeTab === "points"
                    ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                    : "text-gray-500"
                }`}
              >
                💎 Lịch sử điểm ({pointsHistory.length})
              </button>
            </div>

            {/* ===== ORDERS TAB ===== */}
            {activeTab === "orders" && (
              <div>
                {orders.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    Chưa có đơn hàng nào
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Mã đơn
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Ngày
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Số món
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Tổng tiền
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Thanh toán
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                            Trạng thái
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-200">
                        {orders.map((order) => {
                          const payment = order.payment_method || "-";
                          const total =
                            order.order_total ||
                            order.total ||
                            order.final_price ||
                            0;
                          const orderId = order.order_number || order.id;
                          const badge = getStatusBadge(
                            order.status || order.order_status
                          );

                          return (
                            <tr
                              key={order.order_number || order.id}
                              className="hover:bg-gray-50"
                            >
                              <td className="px-4 py-2 font-mono text-sm">
                                {orderId ? `#${orderId}` : "-"}
                              </td>

                              <td className="px-4 py-2 text-sm">
                                {formatDate(order.created_at)}
                              </td>

                              <td className="px-4 py-2 text-center">
                                {order.item_count}
                              </td>

                              <td className="px-4 py-2 font-semibold">
                                {formatCurrency(total)}
                              </td>

                              <td className="px-4 py-2">
                                <span
                                  className={`px-2 py-1 text-xs rounded ${getPaymentBadge(
                                    payment
                                  )}`}
                                >
                                  {payment}
                                </span>
                              </td>

                              <td className="px-4 py-2">
                                <span
                                  className={`px-2 py-1 text-xs rounded ${badge.color}`}
                                >
                                  {badge.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ===== POINTS TAB ===== */}
            {activeTab === "points" && (
              <div className="p-6">
                {pointsSummary && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-green-50 p-4 rounded">
                      <div className="text-sm text-gray-600">Tổng tích</div>
                      <div className="text-xl font-bold text-green-600">
                        +{pointsSummary.total_earned}
                      </div>
                    </div>

                    <div className="bg-red-50 p-4 rounded">
                      <div className="text-sm text-gray-600">Tổng dùng</div>
                      <div className="text-xl font-bold text-red-600">
                        -{pointsSummary.total_used}
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded">
                      <div className="text-sm text-gray-600">Điểm hiện tại</div>
                      <div className="text-xl font-bold text-blue-600">
                        {selectedCustomer.points}
                      </div>
                    </div>
                  </div>
                )}

                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs">Ngày</th>
                      <th className="px-4 py-2 text-left text-xs">Loại</th>
                      <th className="px-4 py-2 text-left text-xs">+ Điểm</th>
                      <th className="px-4 py-2 text-left text-xs">- Điểm</th>
                      <th className="px-4 py-2 text-left text-xs">Mã đơn</th>
                      <th className="px-4 py-2 text-left text-xs">Ghi chú</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {pointsHistory.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2 text-sm">
                          {formatDate(p.created_at)}
                        </td>

                        <td className="px-4 py-2">
                          {p.points_earned > 0 ? (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded">
                              Tích điểm
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded">
                              Sử dụng
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-2 text-green-600 font-bold">
                          {p.points_earned > 0 ? `+${p.points_earned}` : ""}
                        </td>

                        <td className="px-4 py-2 text-red-600 font-bold">
                          {p.points_used > 0 ? `-${p.points_used}` : ""}
                        </td>

                        <td className="px-4 py-2 font-mono text-sm">
                          {p.order_number || "-"}
                        </td>

                        <td className="px-4 py-2 text-gray-600">
                          {p.description || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADJUST POINTS MODAL */}
      {showAdjustModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-2">Điều chỉnh điểm</h3>
            <p className="text-gray-600 mb-4">
              {selectedCustomer.name} ({selectedCustomer.phone})
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Số điểm *</label>
              <input
                type="number"
                className="w-full px-3 py-2 border rounded"
                value={adjustPoints}
                onChange={(e) => setAdjustPoints(e.target.value)}
                placeholder="Nhập số dương để cộng, số âm để trừ"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Ghi chú *</label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 border rounded"
                value={adjustDescription}
                onChange={(e) => setAdjustDescription(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <button
                className="flex-1 py-2 border rounded hover:bg-gray-100"
                onClick={() => setShowAdjustModal(false)}
              >
                Hủy
              </button>
              <button
                className="flex-1 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
                disabled={!adjustPoints || !adjustDescription}
                onClick={async () => {
                  try {
                    await axiosClient.put(
                      `/admin/customers/${selectedCustomer.id}/points`,
                      {
                        points: parseInt(adjustPoints, 10),
                        description: adjustDescription,
                      }
                    );

                    setMessage("✅ Điều chỉnh điểm thành công");
                    setShowAdjustModal(false);
                    fetchCustomerDetail(selectedCustomer.id);
                  } catch (err) {
                    console.error("❌ adjust points error:", err);
                    setMessage("❌ Lỗi khi điều chỉnh điểm");
                  }
                }}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
