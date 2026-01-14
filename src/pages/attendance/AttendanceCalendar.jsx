import React, { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AttendanceCalendar() {
  const [calendar, setCalendar] = useState({});
  const [loading, setLoading] = useState(false);

  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  const [message, setMessage] = useState("");

  // Modal chi tiết 1 bản ghi ca làm
  const [selectedShift, setSelectedShift] = useState(null);

  // Modal chi tiết theo NGÀY
  const [selectedDate, setSelectedDate] = useState(null);

  // Filter theo ca
  const [shiftFilter, setShiftFilter] = useState("ALL");

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);



  const fetchCalendar = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/admin/user-shifts/calendar", {
        params: { year, month },
      });
      setCalendar(res.data || {});
      setMessage("");
    } catch (err) {
      setMessage("❌ Không tải được lịch");
      setCalendar({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month]);

  const daysInMonth = useMemo(
    () => new Date(year, month, 0).getDate(),
    [year, month]
  );
  const firstDay = useMemo(
    () => new Date(year, month - 1, 1).getDay(),
    [year, month]
  );

  const formatDate = (d) =>
    `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const fmt = (t) => (t ? t : "-");

  const statusColor = (s) => {
    switch (s) {
      case "Không đi làm":
        return "bg-red-50 text-red-700 border-red-200";
      case "Không checkout":
        return "bg-yellow-50 text-yellow-800 border-yellow-200";
      case "Đi trễ":
      case "Về sớm":
      case "Trễ & sớm":
        return "bg-orange-50 text-orange-800 border-orange-200";
      case "Chưa tới ngày":
        return "bg-gray-50 text-gray-700 border-gray-200";
      default:
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
    }
  };

  // Badge cho ca (ngắn gọn, nhìn gọn)
  const getShiftCode = (name = "") => {
    const n = String(name).trim();
    const m = n.match(/Ca\s*([0-9]+)/i);
    if (m?.[1]) return `C${m[1]}`;
    if (/sáng/i.test(n)) return "SÁNG";
    if (/chiều/i.test(n)) return "CHIỀU";
    // fallback
    return n.length > 6 ? n.slice(0, 6).toUpperCase() : n.toUpperCase();
  };

  // Tất cả ca xuất hiện trong tháng (để làm dropdown filter)
  const allShiftNamesInMonth = useMemo(() => {
    const set = new Set();
    Object.values(calendar || {}).forEach((arr) => {
      (arr || []).forEach((x) => {
        if (x?.shift_name) set.add(x.shift_name);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [calendar]);

  const applyShiftFilter = (items) => {
    if (!items) return [];
    if (shiftFilter === "ALL") return items;
    return items.filter((x) => x.shift_name === shiftFilter);
  };

  // Group theo shift_name + sắp xếp theo start_time (đẹp + đúng thứ tự ca)
  const groupByShift = (items) => {
    const map = new Map();
    (items || []).forEach((it) => {
      const key = it.shift_name || "Không rõ ca";
      if (!map.has(key)) {
        map.set(key, { shift_name: key, items: [], start_time: it.start_time || "99:99:99" });
      }
      const g = map.get(key);
      g.items.push(it);
      if (it.start_time && it.start_time < g.start_time) g.start_time = it.start_time;
    });

    const arr = Array.from(map.values());
    arr.sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
    return arr;
  };

  const MonthNav = () => (
    <div className="flex items-center gap-2">
      <button
        className="px-3 py-2 border rounded-lg hover:bg-gray-50"
        onClick={() => {
          if (month === 1) {
            setMonth(12);
            setYear(year - 1);
          } else setMonth(month - 1);
        }}
      >
        ◀
      </button>

      <div className="font-semibold text-base min-w-[130px] text-center">
        Tháng {month}/{year}
      </div>

      <button
        className="px-3 py-2 border rounded-lg hover:bg-gray-50"
        onClick={() => {
          if (month === 12) {
            setMonth(1);
            setYear(year + 1);
          } else setMonth(month + 1);
        }}
      >
        ▶
      </button>
    </div>
  );

  // ✅ Fix tràn/so le: ô ngày có chiều cao cố định + overflow hidden
  // + phần nội dung chỉ preview gọn (không list dài trong ô)
  const DayCell = ({ day }) => {
    const dateStr = formatDate(day);
    const isToday = dateStr === todayStr;

    const rawItems = calendar[dateStr] || [];
    const items = applyShiftFilter(rawItems);
    const grouped = groupByShift(items);

    const totalAssignments = items.length; // số phân ca
    const totalShifts = grouped.length; // số loại ca trong ngày

    return (
      <div
        className={[
          "rounded-2xl border bg-white p-2",
          "h-[148px] overflow-hidden", // ✅ CHỐNG TRÀN
          "flex flex-col",
          "hover:bg-gray-50 transition",
          isToday ? "ring-2 ring-blue-400" : "",
        ].join(" ")}
      >
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="font-bold text-sm">{day}</div>
            {isToday && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Hôm nay
              </span>
            )}
          </div>
          <div className="text-[11px] text-gray-400">{dateStr}</div>
        </div>

        {/* body */}
        {totalAssignments === 0 ? (
          <div className="text-xs text-gray-400 italic mt-3">Không có ca</div>
        ) : (
          <button
            type="button"
            onClick={() => setSelectedDate(dateStr)}
            className="mt-2 text-left rounded-xl border bg-gray-50 hover:bg-white transition p-2 min-h-0"
            title="Bấm để xem chi tiết ngày"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <b>{totalShifts}</b> ca • <b>{totalAssignments}</b> phân ca
              </div>
              {shiftFilter !== "ALL" && (
                <div className="text-[11px] text-gray-500 truncate max-w-[45%]">
                  Lọc: <b>{shiftFilter}</b>
                </div>
              )}
            </div>

            {/* preview (tối đa 3 ca) */}
            <div className="mt-2 space-y-1">
              {grouped.slice(0, 3).map((g) => {
                const names = (g.items || []).map((x) => x.user_name).filter(Boolean);
                const preview = names.slice(0, 2).join(", ");
                const remain = Math.max(names.length - 2, 0);

                return (
                  <div key={`${dateStr}-${g.shift_name}`} className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full border bg-white text-[11px] font-semibold w-[54px] shrink-0">
                      {getShiftCode(g.shift_name)}
                    </span>

                    <span className="text-[11px] text-gray-700 shrink-0 w-[55px]">
                      {names.length} người
                    </span>

                    <span className="text-[11px] text-gray-500 truncate">
                      {preview}
                      {remain > 0 ? ` +${remain}` : ""}
                    </span>
                  </div>
                );
              })}

              {grouped.length > 3 && (
                <div className="text-[11px] text-gray-500">
                  + {grouped.length - 3} ca khác...
                </div>
              )}
            </div>
          </button>
        )}
      </div>
    );
  };

  const renderCalendar = () => {
    const grid = [];

    // ô trống đầu tháng
    for (let i = 0; i < firstDay; i++) {
      grid.push(
        <div
          key={`e${i}`}
          className="rounded-2xl border bg-white h-[148px]"
        />
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      grid.push(<DayCell key={day} day={day} />);
    }

    return grid;
  };

  // Modal: Chi tiết 1 ca làm (bản ghi)
  const ShiftDetailModal = () => {
    if (!selectedShift) return null;
    const d = selectedShift;

    return (
      <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
        <div className="bg-white p-5 rounded-2xl shadow w-full max-w-md border">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h2 className="text-lg font-bold">📋 Chi tiết ca làm</h2>
            <button
              onClick={() => setSelectedShift(null)}
              className="px-2 py-1 rounded border hover:bg-gray-50"
            >
              ✖
            </button>
          </div>

          <div className="space-y-1 text-sm">
            <p><b>Nhân viên:</b> {d.user_name}</p>
            <p><b>Ngày:</b> {d.shift_date || selectedDate || "-"}</p>
            <p><b>Ca:</b> {d.shift_name}</p>
            <p><b>Giờ chuẩn:</b> {d.start_time} – {d.end_time}</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl mt-3 text-sm space-y-1">
            <p><b>Check-in:</b> {d.checkin || "Chưa check-in"}</p>
            <p><b>Check-out:</b> {d.checkout || "Chưa check-out"}</p>
            <p><b>Đi trễ:</b> {Number(d.late || 0)} phút</p>
            <p><b>Về sớm:</b> {Number(d.early || 0)} phút</p>
            <p><b>Giờ làm:</b> {Number(d.hours || 0).toFixed(1)} giờ</p>
            <p className="pt-1">
              <b>Trạng thái:</b>{" "}
              <span className={`inline-block px-2 py-1 rounded text-xs border ${statusColor(d.status)}`}>
                {d.status}
              </span>
            </p>
          </div>

          <div className="text-right mt-4">
            <button
              onClick={() => setSelectedShift(null)}
              className="px-4 py-2 rounded border hover:bg-gray-50"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal: Chi tiết theo NGÀY (đủ ca, đủ người)
  const DayDetailModal = () => {
    if (!selectedDate) return null;

    const rawItems = calendar[selectedDate] || [];
    const items = applyShiftFilter(rawItems);
    const grouped = groupByShift(items);

    return (
      <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
        <div className="bg-white rounded-2xl shadow w-full max-w-3xl border overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">📅 Chi tiết ngày {selectedDate}</h2>
              <p className="text-sm text-gray-500">
                {shiftFilter === "ALL"
                  ? `Tổng ${items.length} phân ca`
                  : `Đang lọc: ${shiftFilter} • ${items.length} phân ca`}
              </p>
            </div>

            <button
              onClick={() => setSelectedDate(null)}
              className="px-3 py-2 rounded-lg border hover:bg-gray-50"
            >
              Đóng
            </button>
          </div>

          <div className="p-4 max-h-[70vh] overflow-y-auto">
            {items.length === 0 ? (
              <div className="text-sm text-gray-500 italic">Không có dữ liệu.</div>
            ) : (
              <div className="space-y-4">
                {grouped.map((g) => (
                  <div key={`${selectedDate}-${g.shift_name}`} className="border rounded-2xl overflow-hidden">
                    <div className="px-3 py-2 bg-gray-50 border-b flex items-center justify-between">
                      <div className="font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full border bg-white text-[11px] font-semibold">
                          {getShiftCode(g.shift_name)}
                        </span>
                        <span>{g.shift_name}</span>
                      </div>
                      <div className="text-sm text-gray-600">{g.items.length} người</div>
                    </div>

                    <div className="divide-y">
                      {g.items.map((it, idx) => (
                        <button
                          type="button"
                          key={`${selectedDate}-${g.shift_name}-${idx}`}
                          onClick={() => setSelectedShift({ ...it, shift_date: selectedDate })}
                          className="w-full text-left px-3 py-2 hover:bg-gray-50"
                          title="Bấm để xem chi tiết"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-medium truncate">{it.user_name || "-"}</div>

                            <span className={`shrink-0 px-2 py-1 rounded text-xs border ${statusColor(it.status)}`}>
                              {it.status}
                            </span>
                          </div>

                          <div className="text-[12px] text-gray-600 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                            <span><b>IN:</b> {fmt(it.checkin)}</span>
                            <span><b>OUT:</b> {fmt(it.checkout)}</span>
                            <span><b>Trễ:</b> {Number(it.late || 0)}p</span>
                            <span><b>Sớm:</b> {Number(it.early || 0)}p</span>
                            <span><b>Giờ:</b> {Number(it.hours || 0).toFixed(1)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">📅 Lịch Chấm Công</h1>
          <p className="text-sm text-gray-500">
            Ô ngày hiển thị tóm tắt theo ca • Bấm vào ô ngày để xem chi tiết đầy đủ
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <MonthNav />

          <div className="flex items-center gap-2">
            <div className="text-sm text-gray-600">Lọc ca:</div>
            <select
              value={shiftFilter}
              onChange={(e) => setShiftFilter(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">Tất cả</option>
              {allShiftNamesInMonth.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <button
              className="px-3 py-2 rounded-lg border hover:bg-gray-50 text-sm"
              onClick={() => setShiftFilter("ALL")}
              title="Reset lọc"
            >
              Làm mới
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-3 text-red-600 text-sm font-medium">{message}</div>
      )}

      {/* Week header */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((d) => (
          <div key={d} className="text-center font-bold text-sm text-gray-700">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      {loading ? (
        <div className="text-center py-10">⏳ Loading...</div>
      ) : (
        <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
      )}

      <DayDetailModal />
      <ShiftDetailModal />
    </div>
  );
}
