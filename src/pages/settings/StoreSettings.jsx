// src/pages/settings/StoreSettings.jsx
import React, { useEffect, useState, useMemo } from "react";
import axiosClient from "../../api/axiosClient";

// BẢN ĐỒ (OpenStreetMap + Leaflet)
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix đường dẫn icon mặc định của Leaflet trong bundler
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_UPLOAD_URL = "https://ms365.io.vn/uploads";

/* =====================================================
   COMPONENT CHỌN VỊ TRÍ TRÊN BẢN ĐỒ (KHÔNG DÙNG GOOGLE API)
   - Dùng OpenStreetMap tile
   - Click lên bản đồ → cập nhật lat/lng
===================================================== */
function LocationPickerMap({ value, onChange }) {
  // value: { lat, lng } hoặc null
  const defaultCenter = useMemo(
    () =>
      value && !isNaN(value.lat) && !isNaN(value.lng)
        ? value
        : { lat: 10.776, lng: 106.700 }, // default: HCM
    [value]
  );

  function LocationMarker() {
    const [position, setPosition] = useState(defaultCenter);

    useMapEvents({
      click(e) {
        setPosition(e.latlng);
        onChange(e.latlng); // báo ra ngoài để set form.latitude / longitude
      },
    });

    return position ? <Marker position={position} /> : null;
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={16}
      scrollWheelZoom={true}
      style={{ height: "280px", width: "100%", borderRadius: "0.5rem" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationMarker />
    </MapContainer>
  );
}

export default function StoreSettings() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [store, setStore] = useState(null); // dữ liệu trong DB
  const [editMode, setEditMode] = useState(false);

  const [form, setForm] = useState({
    store_name: "",
    address: "",
    phone: "",
    vat_percent: 0,
    print_footer: "",
    latitude: "",
    longitude: "",
    logo: null,
  });

  const [previewLogo, setPreviewLogo] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  /* =============== LẤY THÔNG TIN QUÁN =============== */
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axiosClient.get("/admin/store-settings");

      if (res.data?.success) {
        setStore(res.data.settings);
      } else {
        setError(res.data?.message || "Không thể tải thông tin quán");
      }
    } catch (err) {
      console.error("get store-settings error:", err);
      setError("Không thể tải thông tin quán");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  /* =============== BẮT ĐẦU SỬA =============== */
  const handleStartEdit = () => {
    setError("");
    setMessage("");

    setForm({
      store_name: store?.store_name || "",
      address: store?.address || "",
      phone: store?.phone || "",
      vat_percent:
        store?.vat_percent !== undefined && store?.vat_percent !== null
          ? store.vat_percent
          : 0,
      print_footer: store?.print_footer || "",
      latitude: store?.latitude || "",
      longitude: store?.longitude || "",
      logo: null,
    });

    if (store?.logo) {
      setPreviewLogo(`${API_UPLOAD_URL}/${store.logo}`);
    } else {
      setPreviewLogo(null);
    }

    setEditMode(true);
  };

  /* =============== HỦY SỬA =============== */
  const handleCancelEdit = () => {
    setEditMode(false);
    setError("");
    setMessage("");
    setForm({
      store_name: "",
      address: "",
      phone: "",
      vat_percent: 0,
      print_footer: "",
      latitude: "",
      longitude: "",
      logo: null,
    });
    setPreviewLogo(null);
  };

  /* =============== LƯU THIẾT LẬP =============== */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.store_name.trim() || !form.address.trim()) {
      setError("Tên quán và địa chỉ không được để trống");
      return;
    }

    try {
      setSaving(true);

      const fd = new FormData();
      fd.append("store_name", form.store_name);
      fd.append("address", form.address);
      fd.append("phone", form.phone || "");
      fd.append("vat_percent", form.vat_percent || 0);
      fd.append("print_footer", form.print_footer || "");
      fd.append("latitude", form.latitude || "");
      fd.append("longitude", form.longitude || "");
      if (form.logo) fd.append("logo", form.logo);

      const res = await axiosClient.put("/admin/store-settings", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.success) {
        setMessage(res.data.message || "Đã lưu thiết lập thông tin quán");
        setEditMode(false);
        await fetchSettings();
      } else {
        setError(res.data?.message || "Không thể lưu thiết lập quán");
      }
    } catch (err) {
      console.error("upsert store-settings error:", err);
      setError(err.response?.data?.message || "Không thể lưu thiết lập quán");
    } finally {
      setSaving(false);
    }
  };

  /* =============== MỞ GOOGLE MAPS =============== */
  const openOnGoogleMaps = () => {
    const lat = form.latitude || store?.latitude;
    const lng = form.longitude || store?.longitude;
    const query = store?.address || form.address || "coffee shop";

    let url = "https://www.google.com/maps/search/?api=1&query=";
    if (lat && lng) {
      url += encodeURIComponent(`${lat},${lng}`);
    } else {
      url += encodeURIComponent(query);
    }
    window.open(url, "_blank");
  };

  /* =============== UI =============== */
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 mt-16">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-2xl">🏪</span>
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            Thiết lập thông tin quán
          </h1>
          <p className="text-sm text-slate-500">
            Xem thông tin quán, vị trí trên bản đồ và chỉnh sửa khi cần.
          </p>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="mb-4 px-4 py-3 rounded border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 px-4 py-3 rounded border border-red-300 bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-lg shadow p-6 text-center text-slate-500">
          Đang tải thông tin quán...
        </div>
      )}

      {/* ===== VIEW MODE ===== */}
      {!loading && !editMode && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          {!store && (
            <div className="text-sm text-slate-600">
              Chưa cấu hình thông tin quán.
              <button
                onClick={handleStartEdit}
                className="ml-2 text-blue-600 underline"
              >
                Thiết lập thông tin quán ngay
              </button>
            </div>
          )}

          {store && (
            <>
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="flex-1 space-y-3">
                  <div>
                    <div className="text-xs uppercase text-slate-400">
                      Tên quán
                    </div>
                    <div className="text-lg font-semibold text-slate-800">
                      {store.store_name || "—"}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs uppercase text-slate-400">
                      Địa chỉ
                    </div>
                    <div className="text-sm text-slate-700">
                      {store.address || "—"}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs uppercase text-slate-400">
                        Số điện thoại
                      </div>
                      <div className="text-sm text-slate-700">
                        {store.phone || "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs uppercase text-slate-400">
                        Thuế VAT (%)
                      </div>
                      <div className="text-sm text-slate-700">
                        {store.vat_percent ?? 0}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs uppercase text-slate-400">
                      Lời cảm ơn trên hóa đơn
                    </div>
                    <div className="text-sm text-slate-700 whitespace-pre-line">
                      {store.print_footer || "—"}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs uppercase text-slate-400">
                        Vĩ độ (Latitude)
                      </div>
                      <div className="text-sm text-slate-700">
                        {store.latitude || "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs uppercase text-slate-400">
                        Kinh độ (Longitude)
                      </div>
                      <div className="text-sm text-slate-700">
                        {store.longitude || "—"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logo */}
                <div className="w-full md:w-40 flex flex-col items-center gap-2">
                  <div className="text-xs uppercase text-slate-400">Logo</div>
                  {store.logo ? (
                    <img
                      src={`${API_UPLOAD_URL}/${store.logo}`}
                      alt="Logo quán"
                      className="w-24 h-24 object-cover rounded-full border border-slate-200"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                      Chưa có logo
                    </div>
                  )}
                </div>
              </div>

              {/* Google Maps embed */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-semibold text-slate-700">
                    Vị trí trên Google Maps
                  </div>
                  <button
                    onClick={openOnGoogleMaps}
                    className="text-xs px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    Mở Google Maps
                  </button>
                </div>

                {store.latitude && store.longitude ? (
                  <div className="border rounded-lg overflow-hidden">
                    <iframe
                      title="Vị trí quán trên bản đồ"
                      src={`https://www.google.com/maps?q=${store.latitude},${store.longitude}&z=18&output=embed`}
                      className="w-full h-64"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 border rounded-lg px-4 py-3">
                    Chưa thiết lập toạ độ. Bạn có thể cập nhật khi bấm{" "}
                    <span className="font-semibold">Sửa thông tin quán</span>.
                  </div>
                )}
              </div>
            </>
          )}

          {/* Nút sửa */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleStartEdit}
              className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
            >
              ✏️ {store ? "Sửa thông tin quán" : "Thiết lập thông tin quán"}
            </button>
          </div>
        </div>
      )}

      {/* ===== EDIT MODE (có bản đồ click để lấy tọa độ) ===== */}
      {!loading && editMode && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow p-6 space-y-5"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-2">
            {store ? "Sửa thông tin quán" : "Thiết lập thông tin quán"}
          </h2>

          {/* Tên + địa chỉ */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Tên quán <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="VD: LL Coffee"
                value={form.store_name}
                onChange={(e) =>
                  setForm({ ...form, store_name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Địa chỉ <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="VD: 180 Cao Lỗ, phường 4, Quận 8, TP.HCM"
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
              />
            </div>
          </div>

          {/* Phone + VAT */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Số điện thoại
              </label>
              <input
                type="text"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="VD: 0909xxxxxx"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Thuế VAT (%)
              </label>
              <input
                type="number"
                min="0"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.vat_percent}
                onChange={(e) =>
                  setForm({ ...form, vat_percent: e.target.value })
                }
              />
            </div>
          </div>

          {/* Footer */}
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Lời cảm ơn trên hóa đơn
            </label>
            <textarea
              rows={2}
              className="mt-1 w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="VD: Cảm ơn quý khách đã ghé quán!"
              value={form.print_footer}
              onChange={(e) =>
                setForm({ ...form, print_footer: e.target.value })
              }
            />
          </div>

          {/* BẢN ĐỒ CHỌN TỌA ĐỘ */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Vị trí quán trên bản đồ
            </label>
            <p className="text-xs text-slate-500">
              👉 Bấm vào bản đồ để đặt vị trí quán. Hệ thống sẽ tự động cập nhật
              vĩ độ / kinh độ, bạn không cần nhập tay.
            </p>

            <LocationPickerMap
              value={
                form.latitude && form.longitude
                  ? {
                      lat: Number(form.latitude),
                      lng: Number(form.longitude),
                    }
                  : null
              }
              onChange={(latlng) =>
                setForm({
                  ...form,
                  latitude: latlng.lat.toString(),
                  longitude: latlng.lng.toString(),
                })
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  Vĩ độ (Latitude)
                </label>
                <input
                  type="text"
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 bg-slate-50 text-sm"
                  value={form.latitude}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  Kinh độ (Longitude)
                </label>
                <input
                  type="text"
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 bg-slate-50 text-sm"
                  value={form.longitude}
                  readOnly
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={openOnGoogleMaps}
                className="mt-2 px-4 py-2 rounded bg-emerald-600 text-white text-xs hover:bg-emerald-700"
              >
                📍 Xem vị trí đang chọn trên Google Maps
              </button>
            </div>
          </div>

          {/* Logo */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Logo quán
              </label>
              <input
                type="file"
                accept="image/*"
                className="mt-1 block text-sm"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setForm({ ...form, logo: file });
                    setPreviewLogo(URL.createObjectURL(file));
                  }
                }}
              />
              <p className="mt-1 text-xs text-slate-500">
                Nếu không chọn ảnh mới, logo cũ sẽ được giữ nguyên.
              </p>
            </div>
            {previewLogo && (
              <div className="flex items-center gap-2">
                <img
                  src={previewLogo}
                  alt="Logo preview"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200"
                />
                <span className="text-xs text-slate-500">Xem trước logo</span>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-4 py-2 rounded border border-slate-300 text-slate-700 text-sm hover:bg-slate-50"
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60"
              disabled={saving}
            >
              {saving ? "Đang lưu..." : "💾 Lưu thiết lập"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
