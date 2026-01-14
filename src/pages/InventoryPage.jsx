/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import axiosClient from "../api/axiosClient";
import {
  FaPlus,
  FaWarehouse,
  FaClock,
  FaBalanceScale,
  FaFileExport,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function InventoryPage() {
  const [materials, setMaterials] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // ====== PAGINATION ======
  const [materialPage, setMaterialPage] = useState(1);
  const [materialPageSize, setMaterialPageSize] = useState(20);

  const [logPage, setLogPage] = useState(1);
  const [logPageSize, setLogPageSize] = useState(20);

  const [importData, setImportData] = useState({
    material_id: "",
    amount: "",
    price_per_unit: "",
    import_unit: "g", // sẽ tự set theo nguyên liệu
    note: "",
  });

  const [newMaterial, setNewMaterial] = useState({
    name: "",
    unit: "",
    quantity: "",
    threshold: "",
    price_per_unit: "",
  });

  const [adjustData, setAdjustData] = useState({
    material_id: "",
    new_quantity: "",
    note: "",
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);

  useEffect(() => {
    fetchMaterials();
    fetchLogs();
  }, []);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/admin/inventory");
      const arr = Array.isArray(res.data) ? res.data : [];
      setMaterials(arr);
      setMaterialPage(1);
    } catch (err) {
      console.error("❌ Lỗi khi tải danh sách kho:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await axiosClient.get("/admin/inventory/logs");
      const arr = Array.isArray(res.data) ? res.data : [];
      setLogs(arr);
      setLogPage(1);
    } catch (err) {
      console.error("❌ Lỗi khi tải lịch sử kho:", err);
    }
  };

  const showMessage = (msg) => {
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setMessage(""), 3000);
  };

  // ===== Helpers =====
  const selectedMaterial = useMemo(() => {
    if (!importData.material_id) return null;
    return materials.find((m) => String(m.id) === String(importData.material_id)) || null;
  }, [importData.material_id, materials]);

  const getImportUnitOptions = (materialUnit) => {
    const u = (materialUnit || "").trim().toLowerCase();
    if (u === "g") {
      return [
        { value: "g", label: "gram (g)" },
        { value: "kg", label: "kilogram (kg)" },
      ];
    }
    if (u === "ml") {
      return [
        { value: "ml", label: "milliliter (ml)" },
        { value: "l", label: "liter (l)" },
      ];
    }
    if (u === "cái" || u === "cai" || u === "piece") {
      return [{ value: "cái", label: "cái" }];
    }
    // fallback: chỉ cho đúng đơn vị gốc
    if (materialUnit) return [{ value: materialUnit, label: materialUnit }];
    // chưa chọn nguyên liệu: hiển thị chung
    return [
      { value: "g", label: "gram (g)" },
      { value: "kg", label: "kilogram (kg)" },
      { value: "ml", label: "milliliter (ml)" },
      { value: "l", label: "liter (l)" },
      { value: "cái", label: "cái" },
    ];
  };

  const formatMoney = (n) => Number(n || 0).toLocaleString("vi-VN");

  const paginate = (arr, page, pageSize) => {
    const p = Math.max(1, page);
    const ps = Math.max(1, pageSize);
    const start = (p - 1) * ps;
    return arr.slice(start, start + ps);
  };

  const materialTotalPages = useMemo(() => {
    return Math.max(1, Math.ceil(materials.length / materialPageSize));
  }, [materials.length, materialPageSize]);

  const logTotalPages = useMemo(() => {
    return Math.max(1, Math.ceil(logs.length / logPageSize));
  }, [logs.length, logPageSize]);

  const materialsPaged = useMemo(() => {
    const pageSafe = Math.min(materialPage, materialTotalPages);
    return paginate(materials, pageSafe, materialPageSize);
  }, [materials, materialPage, materialPageSize, materialTotalPages]);

  const logsPaged = useMemo(() => {
    const pageSafe = Math.min(logPage, logTotalPages);
    return paginate(logs, pageSafe, logPageSize);
  }, [logs, logPage, logPageSize, logTotalPages]);

  /* =======================================================
     ➕ Thêm nguyên liệu mới
  ======================================================= */
  const handleAddMaterial = async () => {
    const { name, unit, quantity, threshold, price_per_unit } = newMaterial;
    if (!name || !unit) {
      showMessage("⚠️ Vui lòng nhập tên và đơn vị nguyên liệu!");
      return;
    }
    try {
      await axiosClient.post("/admin/inventory/create", {
        name,
        unit,
        quantity: parseFloat(quantity) || 0,
        threshold: parseFloat(threshold) || 0,
        price_per_unit: parseFloat(price_per_unit) || 0,
      });
      showMessage("✅ Đã thêm nguyên liệu mới!");
      setShowAddModal(false);
      setNewMaterial({
        name: "",
        unit: "",
        quantity: "",
        threshold: "",
        price_per_unit: "",
      });
      fetchMaterials();
      fetchLogs();
    } catch (err) {
      console.error(err);
      showMessage(err?.response?.data?.message || "❌ Lỗi khi thêm nguyên liệu!");
    }
  };

  /* =======================================================
     📥 Nhập hàng (tự đúng đơn vị cái / g / ml)
  ======================================================= */
  const handleImport = async () => {
    if (!importData.material_id || !importData.amount) {
      showMessage("⚠️ Vui lòng chọn nguyên liệu và nhập số lượng!");
      return;
    }
    if (!importData.price_per_unit || importData.price_per_unit <= 0) {
      showMessage("⚠️ Giá nhập phải lớn hơn 0!");
      return;
    }

    try {
      await axiosClient.post("/admin/inventory/import", {
        material_id: Number(importData.material_id),
        amount: parseFloat(importData.amount) || 0,
        price_per_unit: parseFloat(importData.price_per_unit) || 0,
        import_unit: importData.import_unit,
        note: importData.note || "",
      });

      showMessage("✅ Nhập hàng thành công!");
      setImportData({
        material_id: "",
        amount: "",
        price_per_unit: "",
        import_unit: "g",
        note: "",
      });
      fetchMaterials();
      fetchLogs();
    } catch (err) {
      console.error("❌ Lỗi khi nhập hàng:", err);
      showMessage(err?.response?.data?.message || "❌ Lỗi khi nhập hàng!");
    }
  };

  /* =======================================================
     ⚙️ Điều chỉnh tồn kho
  ======================================================= */
  const handleAdjust = async () => {
    if (!adjustData.material_id || adjustData.new_quantity === "") {
      showMessage("⚠️ Vui lòng chọn nguyên liệu và nhập số lượng mới!");
      return;
    }
    try {
      await axiosClient.post("/admin/inventory/adjust", {
        material_id: Number(adjustData.material_id),
        new_quantity: parseFloat(adjustData.new_quantity) || 0,
        note: adjustData.note || "",
      });
      showMessage("✅ Điều chỉnh tồn kho thành công!");
      setShowAdjustModal(false);
      setAdjustData({ material_id: "", new_quantity: "", note: "" });
      fetchMaterials();
      fetchLogs();
    } catch (err) {
      console.error(err);
      showMessage(err?.response?.data?.message || "❌ Lỗi khi điều chỉnh tồn kho!");
    }
  };

  /* =======================================================
     📤 Xuất Excel
  ======================================================= */
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();
      const materialSheet = XLSX.utils.json_to_sheet(
        materials.map((m, index) => ({
          STT: index + 1,
          "Tên nguyên liệu": m.name,
          "Đơn vị": m.unit,
          "Tồn kho": Number(m.quantity || 0),
          "Giá nhập (₫)": Number(m.price_per_unit || 0),
          "Ngưỡng cảnh báo": Number(m.threshold || 0),
          "Trạng thái": Number(m.quantity || 0) <= Number(m.threshold || 0) ? "⚠️ Sắp hết" : "✅ Đủ hàng",
        }))
      );
      XLSX.utils.book_append_sheet(wb, materialSheet, "Nguyên liệu");

      const logSheet = XLSX.utils.json_to_sheet(
        logs.map((l, index) => ({
          STT: index + 1,
          "Nguyên liệu": l.material_name,
          "Loại": l.type === "import" ? "Nhập" : "Xuất",
          "Số lượng": `${Number(l.amount || 0)} ${l.unit || ""}`,
          "Giá (₫/đv)": Number(l.price || 0),
          "Tổng tiền (₫)": Number(l.total_cost || 0),
          "Ghi chú": l.note,
          "Thời gian": l.created_at ? new Date(l.created_at).toLocaleString("vi-VN") : "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, logSheet, "Lịch sử kho");

      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
      saveAs(blob, `BaoCao_Kho_${new Date().toISOString().split("T")[0]}.xlsx`);
      showMessage("✅ Xuất Excel thành công!");
    } catch (err) {
      console.error("❌ Lỗi khi xuất Excel:", err);
      showMessage("❌ Không thể xuất Excel!");
    }
  };

  // ===== Pagination UI component (simple) =====
  const Pagination = ({ page, totalPages, onChange }) => {
    const safePage = Math.min(Math.max(1, page), totalPages);

    const go = (p) => onChange(Math.min(Math.max(1, p), totalPages));

    // tạo dải trang gọn: [1 ... p-1 p p+1 ... last]
    const pages = [];
    const push = (x) => pages.push(x);

    push(1);
    if (safePage - 2 > 2) push("...");
    for (let p = safePage - 2; p <= safePage + 2; p++) {
      if (p > 1 && p < totalPages) push(p);
    }
    if (safePage + 2 < totalPages - 1) push("...");
    if (totalPages > 1) push(totalPages);

    return (
      <div className="flex items-center justify-between mt-3">
        <div className="text-sm text-gray-600">
          Trang <b>{safePage}</b> / <b>{totalPages}</b>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => go(safePage - 1)}
            disabled={safePage <= 1}
            className={`px-3 py-1 rounded border ${
              safePage <= 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"
            }`}
          >
            ← Trước
          </button>

          <div className="flex items-center gap-1">
            {pages.map((p, idx) =>
              p === "..." ? (
                <span key={`dots-${idx}`} className="px-2 text-gray-500">
                  ...
                </span>
              ) : (
                <button
                  key={`p-${p}`}
                  onClick={() => go(p)}
                  className={`px-3 py-1 rounded border ${
                    p === safePage ? "bg-blue-600 text-white border-blue-600" : "hover:bg-gray-100"
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button
            onClick={() => go(safePage + 1)}
            disabled={safePage >= totalPages}
            className={`px-3 py-1 rounded border ${
              safePage >= totalPages ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"
            }`}
          >
            Sau →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FaWarehouse /> Quản lý kho nguyên liệu
        </h1>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <FaFileExport /> Xuất Excel
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
          >
            <FaPlus /> Thêm nguyên liệu
          </button>
          <button
            onClick={() => setShowAdjustModal(true)}
            className="bg-yellow-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-yellow-700"
          >
            <FaBalanceScale /> Điều chỉnh tồn kho
          </button>
        </div>
      </div>

      {/* THÔNG BÁO */}
      {message && (
        <div className="mb-4 px-4 py-3 rounded-lg text-sm font-semibold bg-white border-2 border-gray-300">
          {message}
        </div>
      )}

      {/* DANH SÁCH KHO */}
      <div className="bg-white shadow-md rounded-lg p-4 border-2 border-gray-400 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">📦 Danh sách nguyên liệu</h2>

          <div className="flex items-center gap-2 text-sm">
            <span>Hiển thị</span>
            <select
              value={materialPageSize}
              onChange={(e) => {
                setMaterialPageSize(Number(e.target.value));
                setMaterialPage(1);
              }}
              className="border-2 border-gray-300 rounded px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>dòng</span>
          </div>
        </div>

        {loading ? (
          <p className="italic text-gray-500">Đang tải dữ liệu...</p>
        ) : materials.length === 0 ? (
          <p className="italic text-gray-500">Chưa có nguyên liệu nào</p>
        ) : (
          <>
            <table className="w-full text-sm border-2 border-gray-400 rounded-lg">
              <thead className="bg-gray-200 border-2 border-gray-400">
                <tr>
                  <th className="border px-2 py-2">#</th>
                  <th className="border px-2 py-2 text-left">Tên</th>
                  <th className="border px-2 py-2">Đơn vị</th>
                  <th className="border px-2 py-2">Tồn kho</th>
                  <th className="border px-2 py-2">Giá nhập (₫)</th>
                  <th className="border px-2 py-2">Ngưỡng cảnh báo</th>
                  <th className="border px-2 py-2">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {materialsPaged.map((m, idx) => {
                  const globalIndex = (materialPage - 1) * materialPageSize + idx + 1;
                  const qty = Number(m.quantity || 0);
                  const th = Number(m.threshold || 0);
                  return (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="border px-2 text-center">{globalIndex}</td>
                      <td className="border px-2">{m.name}</td>
                      <td className="border px-2 text-center">{m.unit}</td>
                      <td className="border px-2 text-center">{qty.toLocaleString("vi-VN")}</td>
                      <td className="border px-2 text-center">{formatMoney(m.price_per_unit)} ₫</td>
                      <td className="border px-2 text-center">{th.toLocaleString("vi-VN")}</td>
                      <td className="border px-2 text-center">
                        {qty <= th ? (
                          <span className="text-red-600 font-semibold">⚠️ Sắp hết</span>
                        ) : (
                          <span className="text-green-600">Đủ hàng</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <Pagination
              page={materialPage}
              totalPages={materialTotalPages}
              onChange={(p) => setMaterialPage(p)}
            />
          </>
        )}
      </div>

      {/* NHẬP HÀNG */}
      <div className="bg-white shadow-md rounded-lg p-4 border-2 border-gray-400 mb-8">
        <h2 className="text-lg font-semibold mb-3">📥 Nhập thêm hàng</h2>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={importData.material_id}
            onChange={(e) => {
              const id = e.target.value;
              const mat = materials.find((m) => String(m.id) === String(id));
              const baseUnit = mat?.unit || "g";

              // tự set đơn vị nhập theo đơn vị gốc
              const opts = getImportUnitOptions(baseUnit);
              const nextImportUnit = opts[0]?.value || baseUnit;

              setImportData((prev) => ({
                ...prev,
                material_id: id,
                import_unit: nextImportUnit,
                // optional: gợi ý giá theo giá hiện có trong kho
                price_per_unit: mat?.price_per_unit ? String(mat.price_per_unit) : prev.price_per_unit,
              }));
            }}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="">Chọn nguyên liệu...</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Số lượng nhập..."
            value={importData.amount}
            onChange={(e) => setImportData({ ...importData, amount: e.target.value })}
            className="w-32 border-2 border-gray-400 rounded-lg px-3 py-2"
          />

          {/* Đơn vị nhập: tự đúng theo nguyên liệu, có 'cái' */}
          <select
            value={importData.import_unit}
            onChange={(e) => setImportData({ ...importData, import_unit: e.target.value })}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
            disabled={
              selectedMaterial &&
              (String(selectedMaterial.unit).trim().toLowerCase() === "cái" ||
                String(selectedMaterial.unit).trim().toLowerCase() === "cai")
            }
            title={
              selectedMaterial &&
              (String(selectedMaterial.unit).trim().toLowerCase() === "cái" ||
                String(selectedMaterial.unit).trim().toLowerCase() === "cai")
                ? "Nguyên liệu đơn vị 'cái' không cần quy đổi"
                : ""
            }
          >
            {getImportUnitOptions(selectedMaterial?.unit).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder={`Giá nhập / ${importData.import_unit || "đơn vị"} (₫)`}
            value={importData.price_per_unit}
            onChange={(e) => setImportData({ ...importData, price_per_unit: e.target.value })}
            className="w-48 border-2 border-gray-400 rounded-lg px-3 py-2"
          />

          <input
            type="text"
            placeholder="Ghi chú (nếu có)"
            value={importData.note}
            onChange={(e) => setImportData({ ...importData, note: e.target.value })}
            className="flex-1 border-2 border-gray-400 rounded-lg px-3 py-2"
          />

          <button
            onClick={handleImport}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <FaPlus /> Nhập hàng
          </button>
        </div>

        {selectedMaterial && (
          <p className="mt-2 text-sm text-gray-600">
            Đơn vị gốc: <b>{selectedMaterial.unit}</b> — nhập theo{" "}
            <b>{importData.import_unit}</b>.{" "}
            {(String(selectedMaterial.unit).trim().toLowerCase() === "g" && importData.import_unit === "kg") ||
            (String(selectedMaterial.unit).trim().toLowerCase() === "ml" && importData.import_unit === "l")
              ? "Hệ thống sẽ tự quy đổi về đơn vị gốc."
              : "Không cần quy đổi."}
          </p>
        )}
      </div>

      {/* LỊCH SỬ KHO */}
      <div className="bg-white shadow-md rounded-lg p-4 border-2 border-gray-400">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FaClock /> Lịch sử xuất / nhập kho
          </h2>

          <div className="flex items-center gap-2 text-sm">
            <span>Hiển thị</span>
            <select
              value={logPageSize}
              onChange={(e) => {
                setLogPageSize(Number(e.target.value));
                setLogPage(1);
              }}
              className="border-2 border-gray-300 rounded px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>dòng</span>
          </div>
        </div>

        {logs.length === 0 ? (
          <p className="italic text-gray-500">Chưa có lịch sử kho</p>
        ) : (
          <>
            <table className="w-full text-sm border-2 border-gray-400 rounded-lg">
              <thead className="bg-gray-200 border-2 border-gray-400">
                <tr>
                  <th className="border px-2 py-2">#</th>
                  <th className="border px-2 py-2 text-left">Nguyên liệu</th>
                  <th className="border px-2 py-2">Loại</th>
                  <th className="border px-2 py-2">Số lượng</th>
                  <th className="border px-2 py-2">Giá (₫/đv)</th>
                  <th className="border px-2 py-2">Tổng tiền (₫)</th>
                  <th className="border px-2 py-2 text-left">Ghi chú</th>
                  <th className="border px-2 py-2">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {logsPaged.map((l, idx) => {
                  const globalIndex = (logPage - 1) * logPageSize + idx + 1;
                  return (
                    <tr key={l.id} className="hover:bg-gray-50">
                      <td className="border px-2 text-center">{globalIndex}</td>
                      <td className="border px-2">{l.material_name}</td>
                      <td className="border px-2 text-center font-semibold">
                        {l.type === "import" ? (
                          <span className="text-green-600">Nhập</span>
                        ) : (
                          <span className="text-red-600">Xuất</span>
                        )}
                      </td>
                      <td className="border px-2 text-center">
                        {formatMoney(l.amount)} {l.unit || ""}
                      </td>
                      <td className="border px-2 text-center">{formatMoney(l.price)} ₫</td>
                      <td className="border px-2 text-center font-semibold">
                        {formatMoney(l.total_cost)} ₫
                      </td>
                      <td className="border px-2">{l.note}</td>
                      <td className="border px-2 text-gray-600 text-sm text-center">
                        {l.created_at ? new Date(l.created_at).toLocaleString("vi-VN") : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <Pagination page={logPage} totalPages={logTotalPages} onChange={(p) => setLogPage(p)} />
          </>
        )}
      </div>

      {/* MODAL THÊM NGUYÊN LIỆU */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-[9999]">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[420px] border-2 border-gray-400">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
              <FaPlus /> Thêm nguyên liệu mới
            </h2>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Tên nguyên liệu..."
                value={newMaterial.name}
                onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
              <input
                type="text"
                placeholder="Đơn vị (VD: g, ml, cái...)"
                value={newMaterial.unit}
                onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
              <input
                type="number"
                placeholder="Tồn kho ban đầu..."
                value={newMaterial.quantity}
                onChange={(e) => setNewMaterial({ ...newMaterial, quantity: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
              <input
                type="number"
                placeholder="Ngưỡng cảnh báo..."
                value={newMaterial.threshold}
                onChange={(e) => setNewMaterial({ ...newMaterial, threshold: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
              <input
                type="number"
                placeholder="Giá nhập / đơn vị (₫)"
                value={newMaterial.price_per_unit}
                onChange={(e) => setNewMaterial({ ...newMaterial, price_per_unit: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100"
              >
                Hủy
              </button>
              <button
                onClick={handleAddMaterial}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐIỀU CHỈNH TỒN KHO */}
      {showAdjustModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[420px] border-2 border-gray-400">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
              <FaBalanceScale /> Điều chỉnh tồn kho
            </h2>
            <div className="flex flex-col gap-3">
              <select
                value={adjustData.material_id}
                onChange={(e) => setAdjustData({ ...adjustData, material_id: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              >
                <option value="">Chọn nguyên liệu...</option>
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Tồn kho mới..."
                value={adjustData.new_quantity}
                onChange={(e) => setAdjustData({ ...adjustData, new_quantity: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
              <input
                type="text"
                placeholder="Ghi chú (nếu có)"
                value={adjustData.note}
                onChange={(e) => setAdjustData({ ...adjustData, note: e.target.value })}
                className="border-2 border-gray-400 rounded-lg px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowAdjustModal(false)}
                className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100"
              >
                Hủy
              </button>
              <button
                onClick={handleAdjust}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
