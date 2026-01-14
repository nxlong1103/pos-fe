import React from "react";

export default function AttendanceDetailModal({ data, onClose }) {
  if (!data) return null;

  const today = new Date().toISOString().slice(0, 10);

  // ===== STATUS =====
  let status = data.status;

  if (data.shift_date > today) {
    status = "Chưa tới ngày";
  }

  const statusColor = {
    "Đúng giờ": "bg-green-100 text-green-700",
    "Đi trễ": "bg-orange-100 text-orange-700",
    "Về sớm": "bg-orange-100 text-orange-700",
    "Trễ & sớm": "bg-orange-100 text-orange-700",
    "Không checkout": "bg-yellow-100 text-yellow-700",
    "Không đi làm": "bg-red-100 text-red-700",
    "Chưa tới ngày": "bg-gray-200 text-gray-700",
  }[status];

  // ===== UTILS =====
  const fmt = (t) => (t ? t : "-");
  const workHours = data.work_hour ? (Number(data.work_hour) / 60).toFixed(1) : "0.0";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg p-6 shadow w-full max-w-md animate-fadeIn">
        <h2 className="text-xl font-bold mb-4">📋 Chi tiết chấm công</h2>

        <div className="space-y-2">
          <p>
            <strong>Nhân viên:</strong> {data.user_name}
          </p>

          <p>
            <strong>Ngày:</strong> {data.shift_date}
          </p>

          <p>
            <strong>Ca làm:</strong> {data.shift_name}
          </p>

          <p>
            <strong>Giờ chuẩn:</strong> {data.start_time} – {data.end_time}
          </p>

          <div className="p-3 bg-gray-50 rounded mt-3">
            <p>
              <strong>Check-in:</strong> {fmt(data.check_in)}
            </p>

            <p>
              <strong>Check-out:</strong> {fmt(data.check_out)}
            </p>

            <p>
              <strong>Đi trễ:</strong> {data.late_minutes ?? data.late ?? 0} phút
            </p>

            <p>
              <strong>Về sớm:</strong> {data.early_minutes ?? data.early ?? 0} phút
            </p>

            <p>
              <strong>Tổng giờ làm:</strong> {workHours} giờ
            </p>

            <p className="mt-2">
              <strong>Trạng thái:</strong>{" "}
              <span className={`px-2 py-1 rounded text-xs ${statusColor}`}>
                {status}
              </span>
            </p>

            {data.note && (
              <p className="mt-2">
                <strong>Ghi chú:</strong> {data.note}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-100"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
