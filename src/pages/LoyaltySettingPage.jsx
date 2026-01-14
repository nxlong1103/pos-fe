import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function LoyaltySettingPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    earn_rate: "",
    redeem_rate: "",
    min_redeem_points: ""
  });

  /* =====================================================
     🔐 Get token
  ===================================================== */
  const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : "";
  };

  /* =====================================================
     📋 Fetch settings
  ===================================================== */
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/loyalty-settings`, {
        headers: { Authorization: getToken() }
      });

      if (res.data.success) {
        setSettings(res.data.settings);
        setFormData({
          earn_rate: res.data.settings.earn_rate,
          redeem_rate: res.data.settings.redeem_rate,
          min_redeem_points: res.data.settings.min_redeem_points
        });
      }
    } catch (error) {
      console.error("❌ Lỗi khi tải cài đặt:", error);
      setMessage("❌ Không thể tải cài đặt điểm tích lũy");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     💾 Handle save
  ===================================================== */
  const handleSave = async () => {
    // Validate inputs
    const earnRate = parseFloat(formData.earn_rate);
    const redeemRate = parseFloat(formData.redeem_rate);
    const minRedeemPoints = parseInt(formData.min_redeem_points);

    if (isNaN(earnRate) || earnRate < 0 || earnRate > 1) {
      setMessage("❌ Tỷ lệ tích điểm phải từ 0 đến 1");
      return;
    }

    if (isNaN(redeemRate) || redeemRate <= 0) {
      setMessage("❌ Tỷ lệ quy đổi điểm phải lớn hơn 0");
      return;
    }

    if (isNaN(minRedeemPoints) || minRedeemPoints < 0) {
      setMessage("❌ Điểm tối thiểu phải >= 0");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.put(
        `${API_URL}/loyalty-settings`,
        {
          earn_rate: earnRate,
          redeem_rate: redeemRate,
          min_redeem_points: minRedeemPoints
        },
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage("✅ " + res.data.message);
        await fetchSettings();
      }
    } catch (error) {
      console.error("❌ Lỗi khi lưu cài đặt:", error);
      setMessage(error.response?.data?.message || "❌ Không thể lưu cài đặt");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     🔄 Handle reset
  ===================================================== */
  const handleReset = () => {
    if (settings) {
      setFormData({
        earn_rate: settings.earn_rate,
        redeem_rate: settings.redeem_rate,
        min_redeem_points: settings.min_redeem_points
      });
      setMessage("");
    }
  };

  /* =====================================================
     💰 Format percentage
  ===================================================== */
  const formatPercentage = (rate) => {
    return (parseFloat(rate) * 100).toFixed(2) + "%";
  };

  /* =====================================================
     🔄 Effects
  ===================================================== */
  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  /* =====================================================
     🎨 RENDER
  ===================================================== */
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Thiết lập Điểm tích lũy</h1>
        <p className="text-gray-600">Cấu hình chương trình khách hàng thân thiết</p>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-4 p-4 rounded ${
          message.includes("✅") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {message}
        </div>
      )}

      {/* Loading */}
      {loading && !settings && (
        <div className="text-center py-8">
          <div className="text-gray-500">Đang tải...</div>
        </div>
      )}

      {/* Settings Form */}
      {settings && (
        <div className="bg-white rounded-lg shadow-lg max-w-3xl">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Cài đặt tích điểm</h2>
          </div>

          <div className="p-6 space-y-6">
            {/* Earn Rate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tỷ lệ tích điểm (Earn Rate) *
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  max="1"
                  value={formData.earn_rate}
                  onChange={(e) => setFormData({ ...formData, earn_rate: e.target.value })}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.01"
                />
                <div className="text-gray-600 font-medium min-w-[100px]">
                  = {formatPercentage(formData.earn_rate || 0)}
                </div>
              </div>
              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>💡 Giải thích:</strong> Số điểm khách hàng nhận được từ giá trị đơn hàng.
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Ví dụ: <code className="bg-white px-2 py-1 rounded">0.01</code> = 1% → Đơn hàng 100.000đ = <strong className="text-blue-600">1 điểm</strong>
                </p>
              </div>
            </div>

            {/* Redeem Rate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tỷ lệ quy đổi điểm (Redeem Rate) *
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={formData.redeem_rate}
                  onChange={(e) => setFormData({ ...formData, redeem_rate: e.target.value })}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="100"
                />
                <div className="text-gray-600 font-medium min-w-[100px]">
                  điểm = 1.000đ
                </div>
              </div>
              <div className="mt-2 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>💡 Giải thích:</strong> Số điểm cần dùng để giảm 1.000đ khi thanh toán.
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Ví dụ: <code className="bg-white px-2 py-1 rounded">100</code> điểm = 1.000đ → <strong className="text-green-600">1.000 điểm = 10.000đ giảm giá</strong>
                </p>
              </div>
            </div>

            {/* Min Redeem Points */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Điểm tối thiểu để sử dụng *
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={formData.min_redeem_points}
                  onChange={(e) => setFormData({ ...formData, min_redeem_points: e.target.value })}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="50"
                />
                <div className="text-gray-600 font-medium min-w-[100px]">
                  💎 điểm
                </div>
              </div>
              <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>💡 Giải thích:</strong> Khách hàng phải có tối thiểu bao nhiêu điểm mới được sử dụng.
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Ví dụ: <code className="bg-white px-2 py-1 rounded">50</code> điểm → Khách có 49 điểm <strong className="text-red-600">chưa được sử dụng</strong>
                </p>
              </div>
            </div>

            {/* Preview Calculation */}
            {formData.earn_rate && formData.redeem_rate && (
              <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                <h3 className="font-semibold text-purple-900 mb-3">📊 Ví dụ minh họa:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Khách mua đơn hàng:</span>
                    <span className="font-semibold">500.000đ</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Điểm nhận được:</span>
                    <span className="font-semibold text-green-600">
                      {Math.floor(500000 * parseFloat(formData.earn_rate || 0))} 💎
                    </span>
                  </div>
                  <div className="border-t border-purple-200 my-2"></div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Khách có:</span>
                    <span className="font-semibold">1.000 💎</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Có thể giảm:</span>
                    <span className="font-semibold text-blue-600">
                      {Math.floor(1000 / parseFloat(formData.redeem_rate || 1) * 1000).toLocaleString()}đ
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-6 bg-gray-50 border-t flex gap-3 justify-end">
            <button
              onClick={handleReset}
              disabled={loading}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
            >
              🔄 Hoàn tác
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? "Đang lưu..." : "💾 Lưu cài đặt"}
            </button>
          </div>

          {/* Last Updated */}
          {settings.updated_at && (
            <div className="px-6 pb-4 text-sm text-gray-500">
              Cập nhật lần cuối: {new Date(settings.updated_at).toLocaleString("vi-VN")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
