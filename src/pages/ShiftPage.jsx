import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function ShiftPage() {
  const [view, setView] = useState("list");

  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [calendar, setCalendar] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // Calendar navigation
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);

  // Modal phân công nhiều nhân viên
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignData, setAssignData] = useState({
    shift_date: "",
    shift_id: "",
    user_ids: [],
  });

  // Form ca làm
  const [formData, setFormData] = useState({
    name: "",
    start_time: "",
    end_time: "",
    checkin_start: "",
    checkout_start: "",
    checkout_end: "",
    note: "",
  });

  /* =====================================================
     🔐 TOKEN
  ===================================================== */
  const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : "";
  };

  /* =====================================================
     📥 Fetch ca làm
  ===================================================== */
  const fetchShifts = async () => {
    try {
      const res = await axios.get(`${API_URL}/shifts?includeInactive=true`, {
        headers: { Authorization: getToken() },
      });

      if (res.data.success) setShifts(res.data.shifts);
    } catch (e) {
      setMessage("❌ Không thể tải danh sách ca");
    }
  };

  /* =====================================================
     📥 Fetch nhân viên (loại admin)
  ===================================================== */
  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: getToken() },
      });

      if (Array.isArray(res.data)) {
        const isAdminUser = (u) => {
          const key = (u.role_key || u.role || "").toString().toLowerCase();
          const name = (u.role_name || "").toString().toLowerCase();
          return (
            key === "admin" ||
            key === "administrator" ||
            name === "admin" ||
            name === "administrator"
          );
        };

        setEmployees(
          res.data.filter(
            (u) => u.status === "active" && !isAdminUser(u)
          )
        );
      }
    } catch (e) {
      console.log("Không thể tải nhân viên");
    }
  };

  /* =====================================================
     📅 Fetch Calendar
  ===================================================== */
  const fetchCalendar = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/shifts/calendar?year=${currentYear}&month=${currentMonth}`,
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setCalendar(res.data.calendar);
      }
    } catch (error) {
      setMessage("❌ Lỗi tải lịch");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     🔄 Toggle active status
  ===================================================== */
  const handleToggle = async (id) => {
    try {
      const res = await axios.patch(
        `${API_URL}/shifts/${id}/toggle`,
        {},
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage(res.data.message);
        fetchShifts();
      }
    } catch (error) {
      setMessage("❌ Không thể thay đổi trạng thái");
    }
  };

  /* =====================================================
     ✏️ Edit shift
  ===================================================== */
  const handleEdit = (shift) => {
    setEditingShift(shift);
    setFormData({
      name: shift.name,
      start_time: shift.start_time,
      end_time: shift.end_time,
      checkin_start: shift.checkin_start || "",
      checkout_start: shift.checkout_start || "",
      checkout_end: shift.checkout_end || "",
      note: shift.note || "",
    });
    setShowModal(true);
  };

  /* =====================================================
     🗑 Delete shift
  ===================================================== */
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa ca làm "${name}"?`)) return;

    try {
      const res = await axios.delete(`${API_URL}/shifts/${id}`, {
        headers: { Authorization: getToken() },
      });

      if (res.data.success) {
        setMessage("✅ Đã xóa ca làm");
        fetchShifts();
        if (view === "calendar") fetchCalendar();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Không thể xóa");
    }
  };

  /* =====================================================
     💾 Submit create/update shift
  ===================================================== */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.start_time || !formData.end_time) {
      setMessage("❌ Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      setLoading(true);

      const url = editingShift
        ? `${API_URL}/shifts/${editingShift.id}`
        : `${API_URL}/shifts`;

      const method = editingShift ? axios.put : axios.post;

      const res = await method(url, formData, {
        headers: { Authorization: getToken() },
      });

      if (res.data.success) {
        setMessage("✅ Lưu ca làm thành công");
        fetchShifts();
        if (view === "calendar") fetchCalendar();
        closeModal();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     ❌ Close Modal
  ===================================================== */
  const closeModal = () => {
    setShowModal(false);
    setEditingShift(null);
    setFormData({
      name: "",
      start_time: "",
      end_time: "",
      checkin_start: "",
      checkout_start: "",
      checkout_end: "",
      note: "",
    });
  };

  /* =====================================================
     Khi chọn ca trong modal phân công
  ===================================================== */
  const handleSelectShift = (shiftId) => {
    const date = assignData.shift_date;

    if (!calendar || !calendar.calendar) {
      setAssignData({
        shift_date: date,
        shift_id: shiftId,
        user_ids: [],
      });
      return;
    }

    const items = calendar.calendar[date] || [];
    const assigned = items.filter((a) => a.shift_id === Number(shiftId));

    if (assigned.length > 0) {
      setAssignData({
        shift_date: date,
        shift_id: shiftId,
        user_ids: assigned.map((a) => a.user_id),
      });
    } else {
      setAssignData({
        shift_date: date,
        shift_id: shiftId,
        user_ids: [],
      });
    }
  };

  /* =====================================================
     useEffect
  ===================================================== */
  useEffect(() => {
    fetchShifts();
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (view === "calendar") fetchCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, currentYear, currentMonth]);

  /* =====================================================
     🔧 CHECKBOX toggle chọn NV
  ===================================================== */
  const toggleUserCheckbox = (id) => {
    let arr = [...assignData.user_ids];
    if (arr.includes(id)) arr = arr.filter((x) => x !== id);
    else arr.push(id);

    setAssignData({ ...assignData, user_ids: arr });
  };

  /* =====================================================
     ➕ MỞ modal thêm ca vào ngày
  ===================================================== */
  const openAssignModal = (date) => {
    setAssignData({
      shift_date: date,
      shift_id: "",
      user_ids: [],
    });
    setEditMode(false);
    setShowAssignModal(true);
  };

  /* =====================================================
     ✏️ MỞ modal sửa ca trong ngày
  ===================================================== */
  const openEditAssignModal = (date, shiftId) => {
    const assigned = calendar.calendar[date].filter(
      (a) => a.shift_id === shiftId
    );

    setAssignData({
      shift_date: date,
      shift_id: shiftId,
      user_ids: assigned.map((a) => a.user_id),
    });

    setEditMode(true);
    setShowAssignModal(true);
  };

  /* =====================================================
     🗑 XÓA ca khỏi 1 ngày (calendar)
  ===================================================== */
  const deleteShiftFromDate = async (date, shiftId) => {
    if (!window.confirm("Xóa ca khỏi ngày này?")) return;

    try {
      const res = await axios.delete(`${API_URL}/shifts/date-delete`, {
        headers: { Authorization: getToken() },
        data: { shift_id: shiftId, shift_date: date },
      });

      if (res.data.success) {
        setMessage("Đã xóa ca");
        fetchCalendar();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Không thể xóa");
    }
  };

  /* =====================================================
     📩 SUBMIT phân công nhiều nhân viên
  ===================================================== */
  const handleAssignMultiple = async (e) => {
    e.preventDefault();

    if (!assignData.shift_id || assignData.user_ids.length === 0) {
      setMessage("❌ Chọn ca & ít nhất 1 nhân viên");
      return;
    }

    try {
      const res = await axios.post(
        `${API_URL}/shifts/assign-multiple`,
        assignData,
        { headers: { Authorization: getToken() } }
      );

      if (res.data.success) {
        setMessage("✅ Đã phân công");
        setShowAssignModal(false);
        setEditMode(false);
        fetchCalendar();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Lỗi phân công");
    }
  };

  /* =====================================================
     ⏳ Calendar helpers
  ===================================================== */
  const getDaysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m - 1, 1).getDay();
  const formatDate = (y, m, d) =>
    `${y}-${m < 10 ? `0${m}` : m}-${d < 10 ? `0${d}` : d}`;

  // TIME → phút
  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":");
    return parseInt(h, 10) * 60 + parseInt(m, 10);
  };

  // Tính giờ làm (luôn dương, cho phép qua 0h)
  const calcDurationHours = (start, end) => {
    if (!start || !end) return "";
    const startM = timeToMinutes(start);
    const endM = timeToMinutes(end);
    const diff = (endM - startM + 24 * 60) % (24 * 60); // 0..1439
    const hours = diff / 60;
    return hours.toFixed(2);
  };

  /* =====================================================
     💡 TÍNH DANH SÁCH NV CHO MODAL PHÂN CÔNG
  ===================================================== */
  const getEmployeesForCurrentAssign = () => {
    if (
      !assignData.shift_id ||
      !assignData.shift_date ||
      !calendar ||
      !calendar.calendar
    ) {
      return employees.map((emp) => ({
        ...emp,
        _isAssignedCurrent: false,
        _hasConflict: false,
      }));
    }

    const shiftId = Number(assignData.shift_id);
    const date = assignData.shift_date;

    const targetShift = shifts.find((s) => s.id === shiftId);
    if (!targetShift) {
      return employees.map((emp) => ({
        ...emp,
        _isAssignedCurrent: false,
        _hasConflict: false,
      }));
    }

    const targetStart = timeToMinutes(targetShift.start_time);
    const targetEnd = timeToMinutes(targetShift.end_time);

    const assignments = calendar.calendar[date] || [];

    const assignedCurrent = assignments.filter((a) => a.shift_id === shiftId);
    const assignedIds = assignedCurrent.map((a) => a.user_id);

    const isOverlap = (aStart, aEnd) => {
      return !(aEnd <= targetStart || targetEnd <= aStart);
    };

    return employees
      .map((emp) => {
        const empAssignments = assignments.filter(
          (a) => a.user_id === emp.id
        );

        const isAssignedCurrent = assignedIds.includes(emp.id);

        const otherAssignments = empAssignments.filter(
          (a) => a.shift_id !== shiftId
        );

        const hasConflict = otherAssignments.some((a) =>
          isOverlap(
            timeToMinutes(a.start_time),
            timeToMinutes(a.end_time)
          )
        );

        return {
          ...emp,
          _isAssignedCurrent: isAssignedCurrent,
          _hasConflict: hasConflict,
        };
      })
      .filter((emp) => {
        if (emp._isAssignedCurrent) return true; // luôn giữ người đã phân công
        if (emp._hasConflict) return false; // người bận ca trùng giờ -> ẩn
        return true;
      });
  };

  const employeesForModal = getEmployeesForCurrentAssign();
  // 🔢 Tính tổng số lượt phân công từ dữ liệu calendar
  const getTotalAssignments = () => {
    if (!calendar) return 0;

    // Nếu backend có gửi sẵn thì ưu tiên dùng
    if (typeof calendar.total_assignments === "number")
      return calendar.total_assignments;
    if (typeof calendar.totalAssignments === "number")
      return calendar.totalAssignments;

    // Tự tính từ calendar.calendar
    if (calendar.calendar && typeof calendar.calendar === "object") {
      return Object.values(calendar.calendar).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      );
    }

    return 0;
  };

  /* =====================================================
     📅 RENDER CALENDAR GỘP THEO CA
  ===================================================== */
  const renderCalendar = () => {
    if (!calendar) return null;

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={"e" + i} className="p-2 bg-gray-50" />);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = formatDate(currentYear, currentMonth, d);
      const assignments = calendar.calendar[date] || [];

      const grouped = {};
      assignments.forEach((a) => {
        if (!grouped[a.shift_id]) {
          grouped[a.shift_id] = {
            shift_name: a.shift_name,
            employees: [],
          };
        }
        grouped[a.shift_id].employees.push(a.user_name);
      });

      days.push(
        <div
          key={d}
          className="border rounded-lg p-2 min-h-[110px] bg-white hover:bg-gray-50 transition"
        >
          <div className="font-semibold text-sm mb-1">{d}</div>

          {Object.keys(grouped).map((id) => (
            <div
              key={id}
              className="bg-blue-50 text-blue-800 px-2 py-1 rounded mb-1 text-xs border border-blue-200"
            >
              <div className="flex justify-between gap-2">
                <span>
                  <strong>{grouped[id].shift_name}:</strong>{" "}
                  {grouped[id].employees.join(", ")}
                </span>

                <span className="flex gap-1 flex-shrink-0">
                  <button
                    className="text-yellow-700"
                    onClick={() => openEditAssignModal(date, Number(id))}
                    title="Sửa phân công"
                  >
                    ✏️
                  </button>

                  <button
                    className="text-red-700"
                    onClick={() => deleteShiftFromDate(date, Number(id))}
                    title="Xóa ca khỏi ngày"
                  >
                    🗑
                  </button>
                </span>
              </div>
            </div>
          ))}

          <button
            className="text-xs text-blue-600 mt-1 hover:underline"
            onClick={() => openAssignModal(date)}
          >
            + Thêm ca
          </button>
        </div>
      );
    }

    return days;
  };

  /* =====================================================
     🎨 RENDER UI
  ===================================================== */
  const isError =
    message.startsWith("❌") ||
    message.toLowerCase().includes("lỗi") ||
    message.toLowerCase().includes("không thể");

  return (
    <div className="p-6 bg-gray-100 min-h-screen mt-16">
      {/* THÔNG BÁO */}
      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg font-semibold text-sm ${
            isError
              ? "bg-red-100 text-red-700 border border-red-400"
              : "bg-green-100 text-green-800 border border-green-400"
          }`}
        >
          {message}
        </div>
      )}

      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            ⏰ Quản lý ca làm
          </h1>
          <p className="text-gray-600 mt-1">
            Phân công & sắp lịch cho nhân viên trong quán.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setView(view === "list" ? "calendar" : "list")}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow-sm hover:bg-gray-700 text-sm"
          >
            {view === "list" ? "📅 Xem lịch" : "📋 Xem danh sách"}
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 text-sm"
          >
            ➕ Thêm ca làm
          </button>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === "list" && (
        <div className="bg-white rounded-lg shadow-md border-2 border-gray-300 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Tên ca
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Giờ làm
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Check-in
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Check-out
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Tổng giờ
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-center font-semibold border-b">
                    Hành động
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-8 text-gray-500"
                    >
                      ⏳ Đang tải...
                    </td>
                  </tr>
                ) : shifts.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-8 text-gray-500"
                    >
                      Chưa có ca làm nào.
                    </td>
                  </tr>
                ) : (
                  shifts.map((s) => (
                    <tr key={s.id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">{s.id}</td>
                      <td className="px-4 py-3 font-medium">{s.name}</td>

                      <td className="px-4 py-3">
                        {s.start_time} → {s.end_time}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {s.checkin_start || "-"}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {s.checkout_start && s.checkout_end
                          ? `${s.checkout_start} - ${s.checkout_end}`
                          : "-"}
                      </td>

                      <td className="px-4 py-3 text-blue-700 font-semibold">
                        {calcDurationHours(s.start_time, s.end_time)} giờ
                      </td>

                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggle(s.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            s.status === "active"
                              ? "bg-green-100 text-green-700 border border-green-300"
                              : "bg-gray-200 text-gray-600 border border-gray-300"
                          }`}
                        >
                          {s.status === "active"
                            ? "Đang hoạt động"
                            : "Tạm ngừng"}
                        </button>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEdit(s)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Sửa ca"
                          >
                            ✏️
                          </button>

                          <button
                            onClick={() => handleDelete(s.id, s.name)}
                            className="text-red-600 hover:text-red-800"
                            title="Xóa ca"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CALENDAR VIEW */}
      {view === "calendar" && (
        <div className="space-y-4">
          {/* Thanh điều hướng tháng */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-white p-4 rounded-lg shadow-md border-2 border-gray-300">
            <button
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
              onClick={() => {
                if (currentMonth === 1) {
                  setCurrentMonth(12);
                  setCurrentYear(currentYear - 1);
                } else setCurrentMonth(currentMonth - 1);
              }}
            >
              ◀ Tháng trước
            </button>

            <h2 className="text-lg font-bold text-gray-800 text-center">
              Tháng {currentMonth}/{currentYear}
            </h2>

            <button
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
              onClick={() => {
                if (currentMonth === 12) {
                  setCurrentMonth(1);
                  setCurrentYear(currentYear + 1);
                } else setCurrentMonth(currentMonth + 1);
              }}
            >
              Tháng sau ▶
            </button>
          </div>

          {/* Lịch */}
          <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-300">
            <div className="grid grid-cols-7 gap-2 mb-2 text-xs sm:text-sm">
              {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((d) => (
                <div
                  key={d}
                  className="text-center font-semibold text-gray-700"
                >
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 text-xs sm:text-sm">
              {loading ? (
                <div className="col-span-7 text-center py-8 text-gray-500">
                  ⏳ Đang tải lịch...
                </div>
              ) : (
                renderCalendar()
              )}
            </div>
          </div>

          {/* Tổng phân công */}
          {calendar && (
            <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-300">
              <h3 className="font-semibold text-gray-800">
                Thống kê phân công:
              </h3>
              <p className="text-gray-700 mt-1">
                Tổng số lượt phân công:{" "}
                <span className="font-semibold">{getTotalAssignments()}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODAL TẠO / SỬA CA */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-xl w-full max-w-md border-2 border-gray-300">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editingShift ? "✏️ Sửa ca làm" : "➕ Thêm ca làm"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium">
                  Tên ca<span className="text-red-500"> *</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Giờ bắt đầu<span className="text-red-500"> *</span>
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        start_time: e.target.value,
                      })
                    }
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Giờ kết thúc<span className="text-red-500"> *</span>
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        end_time: e.target.value,
                      })
                    }
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">
                  Check-in từ
                </label>
                <input
                  type="time"
                  value={formData.checkin_start}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checkin_start: e.target.value,
                    })
                  }
                  className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Check-out từ
                  </label>
                  <input
                    type="time"
                    value={formData.checkout_start}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        checkout_start: e.target.value,
                      })
                    }
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Check-out đến
                  </label>
                  <input
                    type="time"
                    value={formData.checkout_end}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        checkout_end: e.target.value,
                      })
                    }
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">
                  Ghi chú
                </label>
                <textarea
                  rows="3"
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                  className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PHÂN CÔNG NHIỀU NHÂN VIÊN */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md border-2 border-gray-300">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              👥 Phân công nhân viên
            </h2>

            <form onSubmit={handleAssignMultiple} className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium">
                  Ngày
                </label>
                <input
                  className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg bg-gray-100 text-sm"
                  value={assignData.shift_date}
                  disabled
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">
                  Ca làm<span className="text-red-500"> *</span>
                </label>
                {editMode ? (
                  <input
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg bg-gray-100 text-sm"
                    value={
                      shifts.find((s) => s.id === Number(assignData.shift_id))
                        ?.name +
                      " (" +
                      shifts.find((s) => s.id === Number(assignData.shift_id))
                        ?.start_time +
                      "-" +
                      shifts.find((s) => s.id === Number(assignData.shift_id))
                        ?.end_time +
                      ")"
                    }
                    disabled
                  />
                ) : (
                  <select
                    className="w-full border-2 border-gray-300 px-3 py-2 rounded-lg text-sm"
                    value={assignData.shift_id}
                    onChange={(e) => handleSelectShift(e.target.value)}
                  >
                    <option value="">-- Chọn ca --</option>
                    {shifts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.start_time}-{s.end_time})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">
                  Nhân viên<span className="text-red-500"> *</span>
                </label>
                <div className="border-2 border-gray-300 p-2 rounded-lg max-h-56 overflow-y-auto space-y-1">
                  {employeesForModal.map((emp) => (
                    <label
                      key={emp.id}
                      className="flex items-center gap-2 text-sm text-gray-800"
                    >
                      <input
                        type="checkbox"
                        checked={assignData.user_ids.includes(emp.id)}
                        onChange={() => toggleUserCheckbox(emp.id)}
                      />
                      <span>
                        {emp.name} ({emp.phone})
                        {emp._isAssignedCurrent && (
                          <span className="ml-1 text-green-600 text-xs">
                            (đã phân công)
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                  {employeesForModal.length === 0 && (
                    <div className="text-xs text-gray-500">
                      Không còn nhân viên rãnh cho ca này.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100"
                  onClick={() => {
                    setShowAssignModal(false);
                    setEditMode(false);
                  }}
                >
                  Hủy
                </button>

              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >
                Lưu
              </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
