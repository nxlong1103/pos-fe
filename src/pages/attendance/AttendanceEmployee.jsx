import React, { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AttendanceEmployee() {
  const [employees, setEmployees] = useState([]);
  const [userId, setUserId] = useState("");

  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  // ✅ CHỌN NGÀY RIÊNG (1..31). "" = tất cả ngày trong tháng
  const [day, setDay] = useState("");

  const [summary, setSummary] = useState(null);
  const [details, setDetails] = useState([]);

  // ✅ Modal state
  const [preview, setPreview] = useState({ open: false, url: "", title: "" });

  // ✅ Lấy base server từ axiosClient (vd baseURL: https://ms365.io.vn/api)
  const serverBase = useMemo(() => {
    const base = axiosClient?.defaults?.baseURL || "";
    const cleaned = base.replace(/\/api\/?$/, "");
    return cleaned || "https://ms365.io.vn";
  }, []);

  // ✅ số ngày trong tháng đang chọn
  const daysInMonth = useMemo(() => {
    return new Date(year, month, 0).getDate();
  }, [month, year]);

  // ✅ nếu đổi tháng/năm mà day vượt quá số ngày -> reset day
  useEffect(() => {
    if (day && Number(day) > daysInMonth) setDay("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daysInMonth]);

  // ✅ chuẩn hoá shift_name -> dùng "_" thay cho khoảng trắng (khớp folder 5_Ca_Sáng)
  const normalizeShiftFolder = (shiftId, shiftName) => {
    const safeName = String(shiftName || "").trim().replace(/\s+/g, "_");
    return `${shiftId}_${safeName}`;
  };

  // ✅ build url ảnh theo format: /uploads/attendance/date/shiftId_shiftName/file
  const buildAttendanceImageUrl = (d, fileName) => {
    if (!fileName) return null;
    if (!String(fileName).includes(".")) return null; // OUT / null => bỏ

    const folderName = normalizeShiftFolder(d.shift_id, d.shift_name);
    return encodeURI(
      `${serverBase}/uploads/attendance/${d.date}/${folderName}/${fileName}`
    );
  };

  const closePreview = () => setPreview({ open: false, url: "", title: "" });

  // ✅ ESC để đóng
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closePreview();
    };
    if (preview.open) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview.open]);

  // Load danh sách nhân viên
  const fetchEmployees = async () => {
    try {
      const res = await axiosClient.get("/admin/users");
      setEmployees(res.data || []);
    } catch (err) {
      console.error("❌ fetchEmployees error:", err);
      setEmployees([]);
    }
  };

  // Load dữ liệu chấm công theo nhân viên
  const fetchData = async () => {
    if (!userId) {
      setSummary(null);
      setDetails([]);
      return;
    }

    try {
      const params = { user_id: userId, month, year };
      if (day) params.day = day; // ✅ gửi ngày nếu có

      const res = await axiosClient.get("/admin/user-shifts/employee", { params });

      setSummary(res.data?.summary || null);
      setDetails(res.data?.details || []);
    } catch (err) {
      console.error("❌ fetchData error:", err);
      setSummary(null);
      setDetails([]);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, month, year, day]);

  const fmt = (t) => (t ? t : "-");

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
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  // ✅ Cell hiển thị ảnh (thumbnail + click mở modal)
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
      <h1 className="text-3xl font-bold mb-4">👤 Chấm Công Theo Nhân Viên</h1>

      {/* SELECT EMPLOYEE */}
      <div className="bg-white p-4 rounded shadow mb-5">
        <label className="font-medium">Chọn nhân viên:</label>

        <select
          className="border px-3 py-2 rounded w-full max-w-xs mt-2"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        >
          <option value="">-- Chọn --</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>

        {/* MONTH & YEAR & DAY SELECTOR */}
        <div className="flex gap-4 mt-4 flex-wrap items-center">
          <div>
            <label>Ngày:</label>
            <select
              className="border px-2 py-1 rounded ml-2"
              value={day}
              onChange={(e) => setDay(e.target.value)}
            >
              <option value="">Tất cả</option>
              {Array.from({ length: daysInMonth }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>

          {day && (
            <button
              type="button"
              className="px-3 py-1 rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 hover:border-red-300 transition"
              onClick={() => setDay("")}
            >
              Bỏ lọc ngày
            </button>
          )}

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

      {/* SUMMARY */}
      {summary && (
        <div className="bg-white p-4 rounded shadow mb-5">
          <h2 className="text-xl font-semibold mb-3">
            📊 Thống kê{" "}
            {day
              ? `ngày ${String(day).padStart(2, "0")}/${String(month).padStart(
                  2,
                  "0"
                )}/${year}`
              : `tháng ${month}/${year}`}
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Box title="Tổng ca đăng ký" value={summary.total_shifts} bg="blue" />
            <Box title="Ca đã làm" value={summary.worked_shifts} bg="green" />
            <Box title="Ca vắng" value={summary.absent_shifts} bg="red" />
            <Box title="Đi trễ" value={summary.late_times} bg="orange" />
            <Box title="Về sớm" value={summary.early_times} bg="yellow" />
            <Box title="Không check-out" value={summary.no_checkout} bg="purple" />
            <Box
              title="Giờ làm"
              value={Number(summary.total_hours || 0).toFixed(1)}
              bg="gray"
            />
          </div>
        </div>
      )}

      {/* DETAIL TABLE */}
      <div className="bg-white rounded shadow">
        <div className="overflow-x-auto">
          <table className="min-w-[1180px] w-full table-fixed">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left w-[140px] whitespace-nowrap">
                  Ngày
                </th>
                <th className="px-3 py-2 text-center w-[90px] whitespace-nowrap">
                  Ca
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
              {details.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-6 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                details.map((d, i) => {
                  const inUrl = buildAttendanceImageUrl(d, d.checkin_img);
                  const outUrl = buildAttendanceImageUrl(d, d.checkout_img);

                  return (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="px-3 py-2 text-left whitespace-nowrap">
                        {d.date}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {d.shift_name}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {fmt(d.checkin)}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        {fmt(d.checkout)}
                      </td>

                      <td className="px-3 py-2 text-center text-red-600 whitespace-nowrap">
                        {Number(d.late || 0)}
                      </td>

                      <td className="px-3 py-2 text-center text-orange-600 whitespace-nowrap">
                        {Number(d.early || 0)}
                      </td>

                      <td className="px-3 py-2 text-center text-green-600 font-bold whitespace-nowrap">
                        {Number(d.hours || 0).toFixed(1)}
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <ImageCell url={inUrl} title={`${d.date} • ${d.shift_name} • IN`} />
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <ImageCell url={outUrl} title={`${d.date} • ${d.shift_name} • OUT`} />
                      </td>

                      <td className="px-3 py-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs ${statusColor(
                            d.status
                          )}`}
                        >
                          {d.status}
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
              Nhấn <b>ESC</b> để đóng.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* BOX UI COMPONENT */
function Box({ title, value, bg }) {
  const colors = {
    blue: "bg-blue-50",
    green: "bg-green-50",
    orange: "bg-orange-50",
    yellow: "bg-yellow-50",
    red: "bg-red-50",
    purple: "bg-purple-50",
    gray: "bg-gray-50",
  };

  return (
    <div className={`p-3 rounded ${colors[bg]}`}>
      <p className="text-gray-600 text-sm">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
