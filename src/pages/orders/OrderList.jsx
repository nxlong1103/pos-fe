import React, { useEffect, useState, useCallback } from "react";
import orderApi from "../../services/orderApi";
import OrderDetailModal from "./OrderDetailModal";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [search, setSearch] = useState("");

  // ✅ tách 2 filter
  const [filterKitchenStatus, setFilterKitchenStatus] = useState("pending"); // mặc định để khỏi trống
  const [filterOrderStatus, setFilterOrderStatus] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await orderApi.getAll();
      setOrders(res.data || []);
    } catch (error) {
      console.error("❌ Lỗi khi tải danh sách đơn hàng:", error);
      setMessage("❌ Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Bạn có chắc muốn xóa đơn hàng #${id}?`)) return;
    try {
      await orderApi.delete(id);
      setMessage(`🗑️ Đã xóa đơn hàng #${id}.`);
      fetchOrders();
    } catch (err) {
      console.error("❌ Lỗi khi xóa đơn:", err);
      setMessage("❌ Không thể xóa đơn hàng.");
    }
  };

  const handleExport = async () => {
    try {
      const res = await orderApi.exportExcel();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "DanhSachDonHang.xlsx");
      document.body.appendChild(link);
      link.click();
      setMessage("✅ Xuất Excel thành công!");
    } catch (error) {
      console.error("❌ Lỗi khi xuất Excel:", error);
      setMessage("❌ Không thể xuất file Excel.");
    }
  };

  // ✅ Trạng thái đơn (orders.status)
  const getOrderStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "🧾 Chưa thanh toán";
      case "paid":
        return "💰 Đã thanh toán";
      case "cancelled":
        return "🚫 Đã hủy";
      default:
        return "Không xác định";
    }
  };

  const getOrderStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500 text-white";
      case "paid":
        return "bg-gray-700 text-white";
      case "cancelled":
        return "bg-red-600 text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

  // ✅ Trạng thái bếp (orders.kitchen_status)
  const getKitchenStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "🕓 Chờ pha chế";
      case "preparing":
        return "☕ Đang pha chế";
      case "serving":
        return "🍽 Đang phục vụ";
      case "completed":
        return "✅ Hoàn tất";
      default:
        return "Không xác định";
    }
  };

  const getKitchenStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-blue-500 text-white";
      case "preparing":
        return "bg-indigo-600 text-white";
      case "serving":
        return "bg-orange-500 text-white";
      case "completed":
        return "bg-green-600 text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

  const filteredOrders = orders
    .filter((o) => {
      const keyword = search.toLowerCase();
      return (
        o.id.toString().includes(keyword) ||
        o.table_name?.toLowerCase().includes(keyword) ||
        o.customer_name?.toLowerCase().includes(keyword) ||
        o.created_by?.toLowerCase().includes(keyword)
      );
    })
    .filter((o) => !filterKitchenStatus || o.kitchen_status === filterKitchenStatus)
    .filter((o) => !filterOrderStatus || o.status === filterOrderStatus);

  const resetFilters = () => {
    setSearch("");
    setFilterOrderStatus("");
    setFilterKitchenStatus("pending");
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen mt-16">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          🧾 Quản lý Đơn hàng
        </h1>
        <button
          onClick={handleExport}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          📤 Xuất Excel
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm font-semibold ${
            message.includes("✅") || message.includes("🗑️")
              ? "bg-green-100 text-green-800 border border-green-400"
              : "bg-red-100 text-red-700 border border-red-400"
          }`}
        >
          {message}
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-400 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="🔍 Tìm theo mã, bàn, khách hàng, người tạo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border-2 border-gray-400 rounded-lg px-3 py-2"
          />

          {/* ✅ filter bếp */}
          <select
            value={filterKitchenStatus}
            onChange={(e) => setFilterKitchenStatus(e.target.value)}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="">-- Tất cả trạng thái bếp --</option>
            <option value="pending">Chờ pha chế</option>
            <option value="preparing">Đang pha chế</option>
            <option value="serving">Đang phục vụ</option>
            <option value="completed">Hoàn tất</option>
          </select>

          {/* ✅ filter trạng thái đơn */}
          <select
            value={filterOrderStatus}
            onChange={(e) => setFilterOrderStatus(e.target.value)}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="">-- Tất cả trạng thái đơn --</option>
            <option value="pending">Chưa thanh toán</option>
            <option value="paid">Đã thanh toán</option>
            <option value="cancelled">Đã hủy</option>
          </select>

          <button
            onClick={resetFilters}
            className="bg-gray-300 px-3 py-2 rounded-lg hover:bg-gray-400"
          >
            🧹 Làm mới
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4">
        <h2 className="text-lg font-semibold mb-3 border-b-2 border-gray-300 pb-2">
          Danh sách đơn hàng
        </h2>

        {loading ? (
          <p className="text-gray-500 italic">Đang tải dữ liệu...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="text-gray-500 italic">Không có đơn hàng nào.</p>
        ) : (
          <table className="w-full text-sm border-2 border-gray-400 rounded-lg overflow-hidden">
            <thead className="bg-gray-200 border-2 border-gray-400">
              <tr>
                <th className="border px-2 py-2 text-center">#</th>
                <th className="border px-2 py-2 text-left">Mã đơn</th>
                <th className="border px-2 py-2 text-left">Bàn / Loại</th>
                <th className="border px-2 py-2 text-left">Khách hàng</th>
                <th className="border px-2 py-2 text-left">Người tạo</th>
                <th className="border px-2 py-2 text-left">Thanh toán</th>
                <th className="border px-2 py-2 text-right">Tổng tiền</th>

                {/* ✅ tách 2 trạng thái */}
                <th className="border px-2 py-2 text-center">Trạng thái bếp</th>
                <th className="border px-2 py-2 text-center">Trạng thái đơn</th>

                <th className="border px-2 py-2 text-center">Ngày tạo</th>
                <th className="border px-2 py-2 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o, index) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="border px-2 py-2 text-center">{index + 1}</td>
                  <td className="border px-2 py-2 font-medium">#{o.id}</td>
                  <td className="border px-2 py-2 text-left">{o.table_name}</td>
                  <td className="border px-2 py-2 text-left">{o.customer_name}</td>

                  <td className="border px-2 py-2">{o.created_by || "-"}</td>
                  <td className="border px-2 py-2">{o.payment_method || "-"}</td>

                  <td className="border px-2 py-2 text-right text-blue-700 font-medium">
                    {Number(o.total).toLocaleString()} ₫
                  </td>

                  {/* ✅ Trạng thái bếp */}
                  <td className="border px-2 py-2 text-center">
                    <span
                      className={`px-3 py-1 rounded text-xs font-semibold ${getKitchenStatusColor(
                        o.kitchen_status
                      )}`}
                    >
                      {getKitchenStatusLabel(o.kitchen_status)}
                    </span>
                  </td>

                  {/* ✅ Trạng thái đơn */}
                  <td className="border px-2 py-2 text-center">
                    <span
                      className={`px-3 py-1 rounded text-xs font-semibold ${getOrderStatusColor(
                        o.status
                      )}`}
                    >
                      {getOrderStatusLabel(o.status)}
                    </span>
                  </td>

                  <td className="border px-2 py-2 text-center">
                    {new Date(o.created_at).toLocaleString("vi-VN")}
                  </td>

                  <td className="border px-2 py-2 text-center space-x-2">
                    <button
                      onClick={() => setSelectedOrderId(o.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      👁 Xem
                    </button>
                    <button
                      onClick={() => handleDelete(o.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      🗑 Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}
    </div>
  );
}
