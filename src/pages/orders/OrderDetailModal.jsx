import React, { useEffect, useState } from "react";
import orderApi from "../../services/orderApi";

export default function OrderDetailModal({ orderId, onClose }) {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await orderApi.getById(orderId);
        if (Array.isArray(res.data) && res.data.length > 0) {
          setOrder(res.data[0]);
        }
      } catch (err) {
        console.error("❌ Lỗi khi tải chi tiết đơn:", err);
      }
    })();
  }, [orderId]);

  if (!order) return null;

  // ✅ Trạng thái đơn (orders.status)
  const translateOrderStatus = (status) => {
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

  // ✅ Trạng thái bếp (orders.kitchen_status)
  const translateKitchenStatus = (status) => {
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

  const calcItemTotal = (item) => {
    const toppingTotal = item.toppings?.reduce(
      (sum, t) => sum + Number(t.price || 0),
      0
    );
    const base = Number(item.base_price || 0);
    return (base + toppingTotal) * Number(item.quantity || 1);
  };

  const totalBeforeDiscount =
    Number(order.total || 0) + Number(order.discount || 0);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-xl shadow-lg w-[720px] max-h-[85vh] overflow-y-auto p-6 relative border-2 border-gray-400">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-gray-500 hover:text-gray-800 text-lg"
        >
          ✖
        </button>

        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          📦 Chi tiết đơn #{order.id}
        </h2>

        <div className="bg-gray-50 border rounded-lg p-3 mb-4 text-sm space-y-1">
          <p>
            👤 <b>Khách hàng:</b> {order.customer_name || "Khách lẻ"}
          </p>

          <p>
            🪑 <b>Bàn:</b> {order.table_name}
          </p>

          <p>
            🧑‍💻 <b>Người tạo đơn:</b> {order.created_by || "-"}
          </p>

          <p>
            💳 <b>Phương thức thanh toán:</b> {order.payment_method || "-"}
          </p>

          {order.payment_method === "Tiền mặt" && (
            <>
              <p>
                💵 <b>Tiền khách đưa:</b>{" "}
                {Number(order.cash_given || 0).toLocaleString("vi-VN")} ₫
              </p>

              <p>
                💸 <b>Tiền thối:</b>{" "}
                {Number(order.change_amount || 0).toLocaleString("vi-VN")} ₫
              </p>
            </>
          )}

          <p>
            🧾 <b>Người xác nhận thanh toán:</b> {order.paid_by || "-"}
          </p>

          <hr className="my-2 border-gray-300" />

          {/* ✅ tách 2 trạng thái */}
          <p>
            🍳 <b>Trạng thái bếp:</b> {translateKitchenStatus(order.kitchen_status)}
          </p>
          <p>
            🧾 <b>Trạng thái đơn:</b> {translateOrderStatus(order.status)}
          </p>

          <hr className="my-2 border-gray-300" />

          <p>
            💵 <b>Tổng ban đầu:</b> {totalBeforeDiscount.toLocaleString("vi-VN")} ₫
          </p>
          <p>
            💸 <b>Giảm giá:</b> -{Number(order.discount).toLocaleString("vi-VN")} ₫
          </p>
          <p>
            💰 <b>Tổng sau giảm:</b> {Number(order.total).toLocaleString("vi-VN")} ₫
          </p>

          <hr className="my-2 border-gray-300" />

          <p>
            🕓 <b>Ngày tạo:</b> {new Date(order.created_at).toLocaleString("vi-VN")}
          </p>
        </div>

        <h3 className="text-md font-semibold mb-2">📋 Danh sách món</h3>

        <table className="w-full text-sm border border-gray-300 rounded">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left border">Tên món</th>
              <th className="p-2 text-center border">Kích cỡ</th>
              <th className="p-2 text-center border">SL</th>
              <th className="p-2 text-right border">Giá</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item, i) => (
              <tr key={i} className="border-t">
                <td className="p-2 border align-top">
                  <div className="font-medium text-gray-800">
                    {item.product_name}
                    <span className="text-gray-500 text-xs ml-1">
                      (+{Number(item.base_price).toLocaleString("vi-VN")}₫)
                    </span>
                  </div>

                  {item.toppings?.length > 0 && (
                    <ul className="text-xs text-gray-600 pl-5 list-disc mt-1">
                      {item.toppings.map((t, j) => (
                        <li key={j}>
                          {t.name} (+{Number(t.price).toLocaleString("vi-VN")}₫)
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.is_combo &&
                    item.combo_items?.map((ci, k) => (
                      <li key={k} className="text-xs text-gray-600 ml-5 list-disc">
                        {ci.name} ({Number(ci.price).toLocaleString("vi-VN")}₫)
                      </li>
                    ))}
                </td>

                <td className="p-2 text-center border">{item.size_name}</td>
                <td className="p-2 text-center border">{item.quantity}</td>

                <td className="p-2 text-right border">
                  {calcItemTotal(item).toLocaleString("vi-VN")} ₫
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
