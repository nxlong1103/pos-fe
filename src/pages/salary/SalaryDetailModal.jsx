import React from "react";
import { FaTimes, FaUser } from "react-icons/fa";

export default function SalaryDetailModal({ salary, onClose }) {
  if (!salary) return null;

  const isHourly = salary.salary_type === "hourly" || salary.employment_type === "part-time";

  const money = (v) => `${Number(v || 0).toLocaleString("vi-VN")} ₫`;

  const hours = (v) => {
    const n = Number(v || 0);
    if (Number.isNaN(n)) return 0;
    return Number.isInteger(n) ? n : n.toFixed(2);
  };

  // Lương giờ quy đổi (backend đã trả hourly_rate, nếu không thì tự tính)
  const baseSalaryNum = Number(salary.base_salary || 0);
  const hourlyRate = Number(
    salary.hourly_rate != null
      ? salary.hourly_rate
      : isHourly
      ? baseSalaryNum
      : baseSalaryNum / 208
  );

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl p-6 border-2 border-gray-300 w-[520px] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FaUser /> Chi tiết lương nhân viên
          </h2>
          <button onClick={onClose} className="text-gray-700 hover:text-red-600">
            <FaTimes />
          </button>
        </div>

        <div className="space-y-2 text-gray-700 text-sm">
          {/* THÔNG TIN CƠ BẢN */}
          <p>
            <strong>Tên nhân viên:</strong> {salary.employee_name}
          </p>
          <p>
            <strong>Chức vụ:</strong> {salary.role_name}
          </p>
          <p>
            <strong>Hình thức:</strong>{" "}
            {isHourly ? "Theo giờ" : "Theo tháng"}
          </p>

          <hr className="my-3" />

          {/* GIỜ LÀM */}
          <p>
            <strong>Giờ làm gốc (chấm công):</strong> {hours(salary.work_hours_raw)} giờ
          </p>
          <p>
            <strong>Giờ đi trễ (quy đổi):</strong> {hours(salary.late_hours)} giờ
          </p>
          <p>
            <strong>Giờ về sớm (quy đổi):</strong> {hours(salary.early_hours)} giờ
          </p>
          <p>
            <strong>Giờ vắng (không làm):</strong> {hours(salary.absent_hours)} giờ
          </p>
          <p className="text-blue-700 font-semibold">
            Giờ thực tế (sau trễ/sớm): {hours(salary.work_effective)} giờ
          </p>

          <hr className="my-3" />

          {/* OT LỄ */}
          <p>
            <strong>OT lễ:</strong> {hours(salary.ot_holiday_hours)} giờ
          </p>
          <p className="ml-4 text-gray-600">
            → Tiền OT lễ (x3): {money(salary.ot_holiday_salary)}
          </p>

          <hr className="my-3" />

          {/* PHẠT */}
          {!isHourly && (
            <>
              <p>
                <strong>Phạt trễ + sớm:</strong> {money(salary.late_early_penalty)}
              </p>
              <p>
                <strong>Phạt vắng:</strong> {money(salary.absent_penalty)}
              </p>
            </>
          )}
          {isHourly && (
            <p className="text-xs text-gray-500">
              Theo giờ: đi trễ / về sớm / vắng ca đã thể hiện bằng việc giảm giờ thực tế, nên không tách phạt riêng.
            </p>
          )}

          <hr className="my-3" />

          {/* LƯƠNG CƠ BẢN */}
          <p>
            <strong>Mức lương:</strong>{" "}
            {isHourly
              ? `${money(salary.base_salary)} / giờ`
              : `${money(salary.base_salary)} / tháng`}
          </p>
          <p>
            <strong>Lương giờ quy đổi:</strong> {money(hourlyRate)} / giờ
          </p>
          <p>
            <strong>Lương tính theo giờ làm:</strong> {money(salary.base_from_hours)}
          </p>
          <p className="text-xs text-gray-500 ml-1">
            {isHourly
              ? "Theo giờ: Lương giờ × Giờ thực tế."
              : "Theo tháng: (Giờ thực tế / 208) × lương tháng."}
          </p>

          <hr className="my-3" />

          {/* CÁC KHOẢN CỘNG / TRỪ KHÁC */}
          <p>
            <strong>Thưởng:</strong> {money(salary.bonus)}
          </p>
          <p>
            <strong>Phụ cấp:</strong> {money(salary.allowance)}
          </p>
          <p>
            <strong>Phạt (khác):</strong> {money(salary.penalty)}
          </p>
          <p>
            <strong>Ứng trước:</strong> {money(salary.advance_amount)}
          </p>

          <hr className="my-3" />

          {/* FINAL */}
          <p className="text-lg font-bold text-green-700">
            Tổng thực nhận: {money(salary.final_salary)}
          </p>

          <p>
            <strong>Phương thức thanh toán:</strong> {salary.payment_method}
          </p>
          <p>
            <strong>Trạng thái:</strong>{" "}
            {salary.status === "approved" ? (
              <span className="text-green-600 font-semibold">Đã duyệt</span>
            ) : (
              <span className="text-orange-600 font-semibold">Chờ duyệt</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
