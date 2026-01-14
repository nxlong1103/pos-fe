/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { FaFileExport, FaPlus, FaCheck, FaHistory, FaEdit } from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import SalaryAddModal from "./SalaryAddModal";
import SalaryEditModal from "./SalaryEditModal";
import SalaryDetailModal from "./SalaryDetailModal";
import SalaryHistoryModal from "./SalaryHistoryModal";

export default function SalaryPage() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [message, setMessage] = useState("");

  const [selectedSalary, setSelectedSalary] = useState(null);
  const [detailSalary, setDetailSalary] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  /* ================= LẤY NHÂN VIÊN ================= */
  const fetchEmployees = async () => {
    try {
      const res = await axiosClient.get("/admin/users/employees/list");
      const filtered = (res.data || []).filter(
        (emp) => emp.role_name?.toLowerCase() !== "admin"
      );
      setEmployees(filtered);
    } catch (err) {
      console.error("❌ Lỗi khi lấy danh sách nhân viên:", err);
    }
  };

  /* ================= LẤY DANH SÁCH LƯƠNG ================= */
  const fetchSalaries = useCallback(
    async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get("/admin/salary", {
          params: { month, status, user_id: employeeId },
        });

        const filtered = (Array.isArray(res.data) ? res.data : []).filter(
          (s) => s.role_name?.toLowerCase() !== "admin"
        );
        setSalaries(filtered);
      } catch (err) {
        console.error("❌ Lỗi khi tải danh sách lương:", err);
      } finally {
        setLoading(false);
      }
    },
    [month, status, employeeId]
  );

  /* ================= LẤY CHI TIẾT LƯƠNG ================= */
  const handleOpenDetail = async (salaryId) => {
    try {
      setDetailLoading(true);
      const res = await axiosClient.get(`/admin/salary/details/${salaryId}`);
      setDetailSalary(res.data);
      setShowDetailModal(true);
    } catch (err) {
      console.error("❌ Lỗi khi lấy chi tiết lương:", err);
      showMessage("❌ Không thể tải chi tiết lương");
    } finally {
      setDetailLoading(false);
    }
  };

  /* ================= LIFECYCLE ================= */
  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchSalaries();
  }, [fetchSalaries]);

  /* ================= HELPERS ================= */
  const showMessage = (msg) => {
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setMessage(""), 3000);
  };

  const formatCurrency = (v) =>
    `${Number(v || 0).toLocaleString("vi-VN")} ₫`;

  const handleExport = () => {
    try {
      const wb = XLSX.utils.book_new();
      const filteredForExport = salaries.filter(
        (s) => s.role_name?.toLowerCase() !== "admin"
      );
const sheet = XLSX.utils.json_to_sheet(
  filteredForExport.map((s, i) => ({
    STT: i + 1,
    "Tên nhân viên": s.employee_name,
    "Chức vụ": s.role_name,
    "Hình thức":
      s.employment_type === "part-time" ? "Giờ (mức/giờ)" : "Tháng (mức/tháng)",
    "Giờ làm": s.total_hours,
    "Lương cơ bản": Number(s.base_salary || 0),
    "Thưởng": Number(s.bonus || 0),
    "Phạt": Number(s.penalty || 0),
    "Phụ cấp": Number(s.allowance || 0),
    "Tổng thực nhận": Number(s.total_salary || 0),
    "Phương thức trả": s.payment_method,
    "Trạng thái": s.status === "approved" ? "Đã duyệt" : "Chờ duyệt",
    "Tháng": s.month,
  }))
);

      XLSX.utils.book_append_sheet(wb, sheet, "BangLuong");
      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      saveAs(
        new Blob([excelBuffer], { type: "application/octet-stream" }),
        `BangLuong_${month || "TatCa"}.xlsx`
      );
      showMessage("✅ Xuất Excel thành công!");
    } catch (err) {
      console.error(err);
      showMessage("❌ Lỗi khi xuất Excel!");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="p-6 bg-gray-100 min-h-screen mt-16">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          💰 Quản lý bảng lương nhân viên
        </h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <FaFileExport /> Xuất Excel
          </button>
          <button
            onClick={() => setShowHistoryModal(true)}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-700"
          >
            <FaHistory /> Lịch sử lương
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
          >
            <FaPlus /> Tạo bảng lương
          </button>
        </div>
      </div>

      {/* BỘ LỌC */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          className="border-2 border-gray-400 rounded-lg px-3 py-2 w-[250px]"
        >
          <option value="">Tất cả nhân viên</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="border-2 border-gray-400 rounded-lg px-3 py-2"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border-2 border-gray-400 rounded-lg px-3 py-2"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">🟡 Chờ duyệt</option>
          <option value="approved">🟢 Đã duyệt</option>
        </select>
      </div>

      {/* THÔNG BÁO */}
      {message && (
        <div className="bg-green-100 text-green-800 p-3 rounded border border-green-400 mb-3">
          {message}
        </div>
      )}

      {/* DANH SÁCH LƯƠNG */}
      <div className="bg-white border-2 border-gray-400 rounded-lg shadow-md p-4">
        {loading ? (
          <p className="italic text-gray-500">Đang tải dữ liệu...</p>
        ) : salaries.length === 0 ? (
          <p className="italic text-gray-500">Chưa có dữ liệu lương</p>
        ) : (
          <table className="w-full text-sm border-2 border-gray-400 rounded-lg">
            <thead className="bg-gray-200 border-2 border-gray-400">
              <tr>
                <th>#</th>
                <th>Tên nhân viên</th>
                <th>Chức vụ</th>
                <th>Hình thức</th>
                <th>Mức lương</th>
                <th>Tổng thực nhận</th>
                <th>Tháng</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((s, i) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="border px-2 text-center">{i + 1}</td>
                  <td className="border px-2">{s.employee_name}</td>
                  <td className="border px-2 text-center">{s.role_name}</td>
                  <td className="border px-2 text-center">
                    {s.employment_type === "part-time" ? "Giờ" : "Tháng"}
                  </td>
                  <td className="border px-2 text-center">
                    {s.employment_type === "part-time"
                      ? `${formatCurrency(s.base_salary)} / giờ`
                      : `${formatCurrency(s.base_salary)} / tháng`}
                  </td>
                  <td className="border px-2 text-center font-semibold text-blue-700">
                    {formatCurrency(s.total_salary)}
                  </td>
                  <td className="border px-2 text-center">{s.month}</td>
                  <td className="border px-2 text-center">
                    {s.status === "approved" ? (
                      <span className="text-green-600 font-semibold">
                        Đã duyệt
                      </span>
                    ) : (
                      <span className="text-orange-600 font-semibold">
                        Chờ duyệt
                      </span>
                    )}
                  </td>
                  <td className="border px-2 text-center">
                    <button
                      onClick={() => handleOpenDetail(s.id)}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                      disabled={detailLoading}
                    >
                      {detailLoading ? "Đang tải..." : "Chi tiết"}
                    </button>
                    {s.status === "pending" && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedSalary(s);
                            setShowEditModal(true);
                          }}
                          className="text-yellow-600 hover:text-yellow-800 mr-3"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={async () => {
                            const payment = window.prompt(
                              "Nhập hình thức trả (cash / bank):",
                              "cash"
                            );
                            if (!payment) return;
                            await axiosClient.put(
                              `/admin/salary/${s.id}/approve`,
                              {
                                payment_method: payment,
                              }
                            );
                            fetchSalaries();
                            showMessage("✅ Duyệt lương thành công!");
                          }}
                          className="text-green-600 hover:text-green-800"
                        >
                          <FaCheck />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODALS */}
      {showAddModal && (
        <SalaryAddModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchSalaries}
        />
      )}

      {showEditModal && selectedSalary && (
        <SalaryEditModal
          show={showEditModal}
          handleClose={() => setShowEditModal(false)}
          salary={selectedSalary}
          onSave={fetchSalaries}
        />
      )}

      {showDetailModal && detailSalary && (
        <SalaryDetailModal
          salary={detailSalary}
          onClose={() => {
            setShowDetailModal(false);
            setDetailSalary(null);
          }}
        />
      )}

      {showHistoryModal && (
        <SalaryHistoryModal onClose={() => setShowHistoryModal(false)} />
      )}
    </div>
  );
}
