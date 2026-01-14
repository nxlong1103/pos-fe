import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { FaTimes, FaClock } from "react-icons/fa";

export default function SalaryHistoryModal({ onClose }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axiosClient.get("/admin/salary/history");
      setHistory(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const formatCurrency = (v) => `${Number(v || 0).toLocaleString("vi-VN")} ₫`;

  return (
    <div className="fixed inset-0 flex justify-center items-center z-[9999] bg-[rgba(255,255,255,0.3)] backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-300 w-[500px] p-6 animate-fadeIn">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <FaClock /> Lịch sử bảng lương
          </h2>
          <button onClick={onClose} className="text-gray-600 hover:text-red-600 transition">
            <FaTimes />
          </button>
        </div>

        {history.length === 0 ? (
          <p className="italic text-gray-500 text-center">Chưa có kỳ lương nào đã duyệt</p>
        ) : (
          <table className="w-full text-sm border border-gray-300 rounded-lg">
            <thead className="bg-gray-100 border-b">
              <tr className="text-gray-700">
                <th className="py-2">Tháng</th>
                <th>Số nhân viên</th>
                <th>Tổng chi trả</th>
                <th>Ngày duyệt cuối</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="border px-2 text-center">{h.month}</td>
                  <td className="border px-2 text-center">{h.total_staff}</td>
                  <td className="border px-2 text-center text-blue-700 font-semibold">
                    {formatCurrency(h.total_paid)}
                  </td>
                  <td className="border px-2 text-center text-gray-600">
                    {new Date(h.last_approved).toLocaleString("vi-VN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
