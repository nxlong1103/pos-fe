// src/pages/tables/TableList.jsx
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from "react-icons/fa";

export default function TableList() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);

  // FORM THÊM MỚI
  const [createForm, setCreateForm] = useState({
    name: "",
    status: "available",
  });

  // FORM SỬA THEO DÒNG
  const [editingId, setEditingId] = useState(null); // id bàn đang sửa
  const [editForm, setEditForm] = useState({
    name: "",
    status: "available",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const showMessage = (msg, type = "success") => {
    setIsError(type === "error");
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (msg) {
      setTimeout(() => setMessage(""), 3500);
    }
  };

  /* ================== LẤY DANH SÁCH BÀN ================== */
  const fetchTables = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/admin/tables");
      setTables(res.data.tables || []);
    } catch (err) {
      console.error("API error:", err);
      showMessage(
        err?.response?.data?.message || "❌ Không thể tải danh sách bàn!",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  /* ================== THÊM BÀN MỚI ================== */
  const resetCreateForm = () => {
    setCreateForm({ name: "", status: "available" });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();

    if (!createForm.name.trim()) {
      showMessage("⚠️ Tên bàn không được để trống!", "error");
      return;
    }

    try {
      await axiosClient.post("/admin/tables", createForm);
      showMessage("✅ Thêm bàn mới thành công!");
      await fetchTables();
      resetCreateForm();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message || "❌ Có lỗi xảy ra, vui lòng thử lại!";
      showMessage(msg, "error");
    }
  };

  /* ================== SỬA BÀN (INLINE) ================== */
  const handleEditClick = (table) => {
    setEditingId(table.id);
    setEditForm({
      name: table.name,
      status: table.status || "available",
    });
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditForm({
      name: "",
      status: "available",
    });
  };

  const handleEditSave = async (id) => {
    if (!editForm.name.trim()) {
      showMessage("⚠️ Tên bàn không được để trống!", "error");
      return;
    }

    try {
      await axiosClient.put(`/admin/tables/${id}`, editForm);
      showMessage("✅ Cập nhật bàn thành công!");
      await fetchTables();
      handleEditCancel();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message || "❌ Không thể cập nhật bàn!";
      showMessage(msg, "error");
    }
  };

  /* ================== XOÁ BÀN ================== */
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa bàn này?")) return;

    try {
      await axiosClient.delete(`/admin/tables/${id}`);
      showMessage("🗑️ Xóa bàn thành công!");
      await fetchTables();
      if (editingId === id) handleEditCancel();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message || "❌ Không thể xóa bàn!";
      showMessage(msg, "error");
    }
  };

  /* ================== RENDER ================== */
  return (
    <div className="p-6 bg-gray-100 min-h-screen mt-16">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          🪑 Quản lý bàn
        </h1>
      </div>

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

      {/* FORM THÊM MỚI (KHÔNG DÙNG ĐỂ SỬA) */}
      <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-400 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-lg font-semibold text-gray-800">
            Thêm bàn mới
          </h2>
          <span className="text-xs text-gray-500">
            Trạng thái mặc định: <b>Trống</b>
          </span>
        </div>

        <form
          onSubmit={handleCreateSubmit}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            type="text"
            placeholder="Tên bàn (VD: Bàn 1, Bàn 2...)"
            value={createForm.name}
            onChange={(e) =>
              setCreateForm({ ...createForm, name: e.target.value })
            }
            className="flex-1 min-w-[220px] border-2 border-gray-400 rounded-lg px-4 py-2"
          />

          <select
            value={createForm.status}
            onChange={(e) =>
              setCreateForm({ ...createForm, status: e.target.value })
            }
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="available">Trống</option>
            <option value="occupied">Đang phục vụ</option>
          </select>

          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <FaPlus />
            Thêm bàn
          </button>
        </form>
      </div>

      {/* DANH SÁCH BÀN */}
      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Danh sách bàn
          </h2>
          {loading && (
            <span className="text-sm text-gray-500 italic">
              Đang tải dữ liệu...
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          {tables.length === 0 ? (
            <p className="text-gray-500 italic">
              Chưa có bàn nào. Hãy thêm bàn mới phía trên.
            </p>
          ) : (
            <table className="w-full text-sm border-2 border-gray-400 rounded-lg overflow-hidden">
              <thead className="bg-gray-200 border-2 border-gray-400">
                <tr>
                  <th className="border-2 border-gray-400 px-4 py-2 text-left">
                    ID
                  </th>
                  <th className="border-2 border-gray-400 px-4 py-2 text-left">
                    Tên bàn
                  </th>
                  <th className="border-2 border-gray-400 px-4 py-2 text-left">
                    Trạng thái
                  </th>
                  <th className="border-2 border-gray-400 px-4 py-2 text-center">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {tables.map((t) => {
                  const isEditing = editingId === t.id;

                  return (
                    <tr key={t.id} className="hover:bg-gray-50">
                      {/* ID */}
                      <td className="border-2 border-gray-400 px-4 py-2">
                        {t.id}
                      </td>

                      {/* TÊN BÀN */}
                      <td className="border-2 border-gray-400 px-4 py-2">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full border border-gray-300 rounded px-2 py-1"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                name: e.target.value,
                              })
                            }
                          />
                        ) : (
                          t.name
                        )}
                      </td>

                      {/* TRẠNG THÁI */}
                      <td className="border-2 border-gray-400 px-4 py-2">
                        {isEditing ? (
                          <select
                            className="border border-gray-300 rounded px-2 py-1"
                            value={editForm.status}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                status: e.target.value,
                              })
                            }
                          >
                            <option value="available">Trống</option>
                            <option value="occupied">Đang phục vụ</option>
                          </select>
                        ) : t.status === "available" ? (
                          <span className="text-green-600 font-medium">
                            Trống
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium">
                            Đang phục vụ
                          </span>
                        )}
                      </td>

                      {/* HÀNH ĐỘNG */}
                      <td className="border-2 border-gray-400 px-4 py-2 text-center">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleEditSave(t.id)}
                              className="text-green-600 hover:text-green-800 mr-3"
                            >
                              <FaSave />
                            </button>
                            <button
                              onClick={handleEditCancel}
                              className="text-gray-600 hover:text-gray-800"
                            >
                              <FaTimes />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditClick(t)}
                              className="text-blue-600 hover:text-blue-800 mr-4"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => handleDelete(t.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <FaTrash />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
