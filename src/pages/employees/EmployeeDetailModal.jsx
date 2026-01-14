import React, { useEffect, useState } from "react";
import employeeApi from "../../services/employeeApi";

export default function EmployeeDetailModal({ id, onClose }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await employeeApi.getById(id);
        setEmployee(res.data);
      } catch (error) {
        console.error("❌ Lỗi khi tải thông tin nhân viên:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading)
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center text-white z-50">
        <div className="bg-gray-800 text-white px-6 py-4 rounded-lg shadow-lg border border-gray-600">
          ⏳ Đang tải dữ liệu...
        </div>
      </div>
    );

  if (!employee)
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center text-white z-50">
        <div className="bg-red-700 text-white px-6 py-4 rounded-lg shadow-lg border border-red-500">
          ❌ Không tìm thấy nhân viên
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 px-4 animate-fadeIn">
      <div className="bg-white border-2 border-gray-400 rounded-xl shadow-2xl w-full max-w-md relative overflow-hidden">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-lg font-bold"
        >
          ✖
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 text-white text-center py-4 border-b border-gray-300">
          <h2 className="text-xl font-bold tracking-wide">
            👤 Thông tin nhân viên
          </h2>
        </div>

        {/* Thông tin chính */}
        <div className="p-6">
          <div className="text-center mb-4">
            <img
              src={
                employee.avatar ||
                "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="avatar"
              className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-gray-300 shadow-sm"
            />
            <h2 className="text-xl font-bold mt-3 text-gray-800">
              {employee.name}
            </h2>
            <p className="text-gray-600 font-medium">
              {employee.role_name || "—"}
            </p>

            <p className="text-sm italic text-gray-500 mt-1">
              {employee.employment_type === "part-time"
                ? "Part-time"
                : "Full-time"}{" "}
              •{" "}
              {employee.status === "active" ? (
                <span className="text-green-600 font-semibold">
                  🟢 Đang làm việc
                </span>
              ) : (
                <span className="text-gray-600 font-semibold">
                  ⚫ Nghỉ việc
                </span>
              )}
            </p>
          </div>

          <div className="border-t border-gray-300 pt-3 text-sm space-y-2">
            <div className="flex justify-between border-b pb-1 border-dashed border-gray-200">
              <span className="font-semibold text-gray-600">
                📞 Số điện thoại
              </span>
              <span className="text-gray-800">{employee.phone || "—"}</span>
            </div>

            <div className="flex justify-between border-b pb-1 border-dashed border-gray-200">
              <span className="font-semibold text-gray-600">✉️ Email</span>
              <span className="text-gray-800">{employee.email || "—"}</span>
            </div>

            <div className="flex justify-between border-b pb-1 border-dashed border-gray-200">
              <span className="font-semibold text-gray-600">💰 Lương cơ bản</span>
              <span className="text-blue-700 font-medium">
                {employee.base_salary
                  ? `${employee.base_salary.toLocaleString()} ₫ ${
                      employee.employment_type === "part-time"
                        ? "/giờ"
                        : "/tháng"
                    }`
                  : "—"}
              </span>
            </div>
          </div>

          {/* QR code */}
          {employee.qr_code && (
            <div className="mt-5 text-center border-t border-gray-200 pt-3">
              <p className="font-semibold text-gray-700 mb-2">📱 Mã QR Chấm công</p>
              <div className="p-3 border-2 border-dashed border-gray-400 rounded-lg inline-block bg-gray-50">
                <img
                  src={
                    employee.qr_code.startsWith("data:image")
                      ? employee.qr_code
                      : `data:image/png;base64,${employee.qr_code}`
                  }
                  alt="QR Code"
                  className="w-36 h-36 mx-auto object-contain"
                />
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-center border-t border-gray-300 bg-gray-50 py-3">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-300 border-2 border-gray-400 rounded-lg hover:bg-gray-400 hover:border-gray-500 transition font-medium"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
