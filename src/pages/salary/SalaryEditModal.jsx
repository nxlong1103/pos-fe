import React, { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";

export default function SalaryEditModal({ show, handleClose, salary, onSave }) {
  const [formData, setFormData] = useState({
    bonus: 0,
    penalty: 0,
    allowance: 0,
    advance_amount: 0,
  });

  useEffect(() => {
    if (salary) {
      setFormData({
        bonus: salary.bonus || 0,
        penalty: salary.penalty || 0,
        allowance: salary.allowance || 0,
        advance_amount: salary.advance_amount || 0,
      });
    }
  }, [salary]);

  if (!show || !salary) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: Number(value) || 0 });
  };

  const handleSubmit = async () => {
    try {
      await axiosClient.put(`/admin/salary/${salary.id}`, formData);
      onSave();
      handleClose();
    } catch (error) {
      console.error("❌ Lỗi cập nhật lương:", error);
    }
  };

  const money = (v) => `${Number(v || 0).toLocaleString("vi-VN")} ₫`;

  // Lương dự kiến = total_salary hiện tại + chênh lệch bonus/allowance/penalty/advance
  const baseTotal = Number(salary.total_salary || 0);
  const estimate =
    baseTotal +
    (formData.bonus - (salary.bonus || 0)) +
    (formData.allowance - (salary.allowance || 0)) -
    (formData.penalty - (salary.penalty || 0)) -
    (formData.advance_amount - (salary.advance_amount || 0));

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
      <div
        className="bg-white rounded-xl shadow-xl border-2 border-gray-300 w-[420px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          ✏️ Chỉnh sửa lương nhân viên
        </h2>

        <div className="space-y-3 text-sm text-gray-700">
          {/* BONUS */}
          <div>
            <label className="font-semibold text-green-700">
              💰 Thưởng (Bonus)
            </label>
            <input
              type="number"
              name="bonus"
              value={formData.bonus}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* PENALTY */}
          <div>
            <label className="font-semibold text-red-700">
              ⚠️ Phạt (Penalty)
            </label>
            <input
              type="number"
              name="penalty"
              value={formData.penalty}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400"
            />
          </div>

          {/* ALLOWANCE */}
          <div>
            <label className="font-semibold text-blue-700">
              🧾 Phụ cấp (Allowance)
            </label>
            <input
              type="number"
              name="allowance"
              value={formData.allowance}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* ADVANCE */}
          <div>
            <label className="font-semibold text-purple-700">
              💸 Ứng trước (Advance)
            </label>
            <input
              type="number"
              name="advance_amount"
              value={formData.advance_amount}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {/* TỔNG DỰ KIẾN */}
          <div className="mt-4 p-3 bg-gray-100 border rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Tổng lương dự kiến:</strong>{" "}
              <span className="text-blue-700 font-semibold">
                {money(estimate)}
              </span>
            </p>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-end gap-3 mt-5">
          <button
            onClick={handleClose}
            className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            💾 Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
