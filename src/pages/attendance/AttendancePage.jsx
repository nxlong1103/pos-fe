import React, { useState } from "react";

// Import 3 pages con
import AttendanceCalendar from "./AttendanceCalendar";
import AttendanceDaily from "./AttendanceDaily";
import AttendanceEmployee from "./AttendanceEmployee";

export default function AttendancePage() {
  const [tab, setTab] = useState("calendar"); // mặc định tab lịch

  const renderTab = () => {
    switch (tab) {
      case "calendar":
        return <AttendanceCalendar />;
      case "daily":
        return <AttendanceDaily />;
      case "employee":
        return <AttendanceEmployee />;
      default:
        return <AttendanceCalendar />;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-2">⏰ Quản lý Chấm Công</h1>
      <p className="text-gray-600 mb-5">
        Theo dõi và quản lý chấm công theo tháng – ngày – nhân viên
      </p>

      {/* TAB BUTTONS */}
      <div className="flex gap-3 mb-5">
        <button
          className={`px-4 py-2 rounded transition ${
            tab === "calendar"
              ? "bg-blue-600 text-white shadow"
              : "bg-white border text-gray-700 hover:bg-gray-100"
          }`}
          onClick={() => setTab("calendar")}
        >
          📅 Lịch chấm công
        </button>

        <button
          className={`px-4 py-2 rounded transition ${
            tab === "daily"
              ? "bg-blue-600 text-white shadow"
              : "bg-white border text-gray-700 hover:bg-gray-100"
          }`}
          onClick={() => setTab("daily")}
        >
          📋 Theo ngày
        </button>

        <button
          className={`px-4 py-2 rounded transition ${
            tab === "employee"
              ? "bg-blue-600 text-white shadow"
              : "bg-white border text-gray-700 hover:bg-gray-100"
          }`}
          onClick={() => setTab("employee")}
        >
          👤 Theo nhân viên
        </button>
      </div>

      {/* CONTENT AREA */}
      <div className="bg-white p-4 rounded shadow animate-fadeIn">
        {renderTab()}
      </div>
    </div>
  );
}
