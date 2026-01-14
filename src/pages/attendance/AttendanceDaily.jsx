import React, { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AttendanceDaily() {
  // ✅ set mặc định theo hôm nay (để luôn có date hợp lệ)
  const today = new Date();
  const [day, setDay] = useState(String(today.getDate())); // luôn có ngày
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [data, setData] = useState([]);

  // ✅ Modal preview state
  const [preview, setPreview] = useState({ open: false, url: "", title: "" });

  // ✅ lấy base server từ axiosClient (vd baseURL: https://ms365.io.vn/api)
  const serverBase = useMemo(() => {
    const base = axiosClient?.defaults?.baseURL || "";
    const cleaned = base.replace(/\/api\/?$/, "");
    return cleaned || "https://ms365.io.vn";
  }, []);

  const pad2 = (n) => String(n).padStart(2, "0");

  // ✅ số ngày trong tháng đang chọn
  const daysInMonth = useMemo(() => new Date(year, month, 0).getDate(), [year, month]);

  // ✅ nếu đổi tháng/năm mà ngày vượt quá số ngày -> set về ngày cuối tháng
  useEffect(() => {
    const d = Number(day || 1);
    if (d > daysInMonth) setDay(String(daysInMonth));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daysInMonth]);

  // ✅ date string gửi backend
  const selectedDate = useMemo(() => {
    const dd = pad2(day || 1);
    const mm = pad2(month);
    return `${year}-${mm}-${dd}`;
  }, [day, month, year]);

  // ✅ chuẩn hoá shift_name -> dùng "_" thay cho khoảng trắng (khớp folder 5_Ca_Sáng)
  const normalizeShiftFolder = (shiftId, shiftName) => {
    const safeName = String(shiftName || "").trim().replace(/\s+/g, "_");
    return `${shiftId}_${safeName}`;
  };

  // ✅ build url ảnh theo format: /uploads/attendance/date/shiftId_shiftName/file
  const buildAttendanceImageUrl = (r, fileName) => {
    if (!fileName) return null;
    if (!String(fileName).includes(".")) return null; // "OUT" hoặc không có đuôi => bỏ

    const folderName = normalizeShiftFolder(r.shift_id, r.shift_name);
    return encodeURI(
      `${serverBase}/uploads/attendance/${r.date}/${folderName}/${fileName}`
    );
  };

  const closePreview = () => setPreview({ open: false, url: "", title: "" });

  // ✅ ESC để đóng popup
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closePreview();
    };
    if (preview.open) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview.open]);

  const fetchAttendance = async () => {
    try {
      const res = await axiosClient.get("/admin/user-shifts/daily", {
        params: { date: selectedDate },
      });
      setData(res.data || []);
    } catch (err) {
      console.error("❌ ERR DAILY:", err);
      setData([]);
    }
  };

  useEffect(() => {
    fetchAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const statusColor = (s) => {
    switch (s) {
      case "Không đi làm":
        return "bg-red-100 text-red-700";
      case "Không checkout":
        return "bg-yellow-100 text-yellow-700";
      case "Đi trễ":
      case "Về sớm":
      case "Trễ & sớm":
        return "bg-orange-100 text-orange-700";
      case "Chưa tới ngày":
        return "bg-gray-200 text-gray-800";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  // ✅ cell ảnh: click mở modal
  const ImageCell = ({ url, title }) => {
    if (!url) return <span className="text-gray-400">-</span>;

    return (
      <button
        type="button"
        className="inline-flex"
        onClick={() => setPreview({ open: true, url, title: title || "Ảnh" })}
        title="Bấm để xem ảnh"
      >
        <img
          src={url}
          alt="attendance"
          className="w-12 h-12 object-cover rounded border cursor-pointer"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </button>
    );
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">📋 Chấm Công Theo Ngày</h1>

      {/* FILTER (giống trang theo nhân viên) */}
      <div className="bg-white p-4 rounded shadow mb-5">
        <div className="flex gap-4 flex-wrap items-center">
          <div>
            <label>Ngày:</label>
            <select
              className="border px-2 py-1 rounded ml-2"
              value={day}
              onChange={(e) => setDay(e.target.value)}
            >
              {Array.from({ length: daysInMonth }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Tháng:</label>
            <select
              className="border px-2 py-1 rounded ml-2"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Năm:</label>
            <select
              className="border px-2 py-1 rounded ml-2"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {Array.from({ length: 8 }).map((_, i) => {
                const y = new Date().getFullYear() - 3 + i;
                return (
                  <option key={y} value={y}>
                    {y}
                  </option>
                );
              })}
            </select>
          </div>

        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded shadow">
        <div className="overflow-x-auto">
          <table className="min-w-[1320px] w-full table-fixed">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left w-[220px] whitespace-nowrap">
                  Nhân viên
                </th>
                <th className="px-3 py-2 text-center w-[110px] whitespace-nowrap">
                  Ca
                </th>
                <th className="px-3 py-2 text-center w-[200px] whitespace-nowrap">
                  Giờ chuẩn
                </th>
                <th className="px-3 py-2 text-center w-[120px] whitespace-nowrap">
                  Check-in
                </th>
                <th className="px-3 py-2 text-center w-[120px] whitespace-nowrap">
                  Check-out
                </th>
                <th className="px-3 py-2 text-center w-[80px] whitespace-nowrap">
                  Trễ
                </th>
                <th className="px-3 py-2 text-center w-[80px] whitespace-nowrap">
                  Sớm
                </th>
                <th className="px-3 py-2 text-center w-[100px] whitespace-nowrap">
                  Giờ làm
                </th>
                <th className="px-3 py-2 text-center w-[140px] whitespace-nowrap">
                  Ảnh IN
                </th>
                <th className="px-3 py-2 text-center w-[140px] whitespace-nowrap">
                  Ảnh OUT
                </th>
                <th className="px-3 py-2 text-center w-[220px] whitespace-nowrap">
                  Trạng thái
                </th>
              </tr>
            </thead>

            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-6 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                data.map((r, i) => {
                  const inUrl = buildAttendanceImageUrl(r, r.checkin_img);
                  const outUrl = buildAttendanceImageUrl(r, r.checkout_img);

                  return (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="px-3 py-2 text-left whitespace-nowrap">
                        {r.user_name}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {r.shift_name}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {r.start_time} – {r.end_time}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {r.checkin || "-"}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {r.checkout || "-"}
                      </td>

                      <td className="px-3 py-2 text-center text-red-600 whitespace-nowrap">
                        {Number(r.late || 0)}
                      </td>

                      <td className="px-3 py-2 text-center text-orange-600 whitespace-nowrap">
                        {Number(r.early || 0)}
                      </td>

                      <td className="px-3 py-2 text-center text-green-700 font-bold whitespace-nowrap">
                        {Number(r.hours || 0).toFixed(1)}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <ImageCell
                          url={inUrl}
                          title={`${r.user_name} • ${r.date} • ${r.shift_name} • IN`}
                        />
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <ImageCell
                          url={outUrl}
                          title={`${r.user_name} • ${r.date} • ${r.shift_name} • OUT`}
                        />
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs ${statusColor(
                            r.status
                          )}`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ MODAL PREVIEW */}
      {preview.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={closePreview}
        >
          <div
            className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold">{preview.title}</h3>
              <button
                type="button"
                onClick={closePreview}
                className="px-3 py-1 rounded hover:bg-gray-100"
                title="Đóng (ESC)"
              >
                ✕
              </button>
            </div>

            <div className="p-4 flex items-center justify-center bg-gray-50">
              <img
                src={preview.url}
                alt="preview"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>

            <div className="px-4 pb-4 text-sm text-gray-500">
              Bấm nền đen hoặc nhấn <b>ESC</b> để đóng.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
