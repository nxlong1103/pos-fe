import React, { useState, useEffect, useMemo } from "react";
import categoryApi from "../../services/categoryApi";
import { FaEdit, FaTrash, FaPlus, FaDownload, FaSearch } from "react-icons/fa";

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: "", type: "drinks" });
  const [filters, setFilters] = useState({
    name: "",
    type: "",
    hasProducts: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);

  // ✅ PHÂN TRANG DANH MỤC
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(8); // mặc định 8 danh mục / trang

  // 🟢 Load danh mục
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await categoryApi.getAll();
      setCategories(res.data || []);
      setCatPage(1);
    } catch (err) {
      console.error("Lỗi khi lấy danh mục:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🟢 Hiển thị thông báo 3s
  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  // 🔍 Lọc nâng cao
  const handleFilter = async () => {
    try {
      const res = await categoryApi.filter(filters);
      setCategories(res.data || []);
      setCatPage(1);
    } catch (err) {
      console.error("Lỗi khi lọc danh mục:", err);
    }
  };

  // 🧾 Xem sản phẩm trong danh mục
  const fetchProductsByCategory = async (categoryId) => {
    try {
      const res = await categoryApi.getProductsByCategory(categoryId);
      setProducts(res.data || []);
      setSelectedCategory(categoryId);
    } catch (err) {
      console.error("Lỗi khi lấy sản phẩm:", err);
    }
  };

  // 🟢 Thêm danh mục mới
  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      showMessage("⚠️ Vui lòng nhập tên danh mục!");
      return;
    }

    const isDuplicate = categories.some(
      (c) =>
        c.name.trim().toLowerCase() === newCategory.name.trim().toLowerCase()
    );
    if (isDuplicate) {
      showMessage("❌ Tên danh mục đã tồn tại!");
      return;
    }

    try {
      await categoryApi.add(newCategory);
      setNewCategory({ name: "", type: "drinks" });
      fetchCategories();
      showMessage("✅ Thêm danh mục thành công!");
    } catch (err) {
      console.error("Lỗi khi thêm danh mục:", err);
      showMessage("❌ Lỗi khi thêm danh mục!");
    }
  };

  // 🗑️ Xóa danh mục
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa danh mục này không?")) return;
    try {
      await categoryApi.delete(id);
      fetchCategories();
      setProducts([]);
      showMessage("🗑️ Xóa danh mục thành công!");
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "❌ Không thể xóa danh mục này (có thể đang chứa sản phẩm)!"
      );
    }
  };

  // ✏️ Mở modal chỉnh sửa
  const openEditModal = (category) => {
    setEditingCategory({ ...category });
  };

  // 🟢 Lưu danh mục sau khi chỉnh sửa
  const handleSaveEdit = async () => {
    if (!editingCategory.name.trim()) {
      showMessage("⚠️ Vui lòng nhập tên danh mục!");
      return;
    }

    try {
      await categoryApi.update(editingCategory.id, {
        name: editingCategory.name,
        type: editingCategory.type,
      });
      showMessage("✅ Cập nhật danh mục thành công!");
      setEditingCategory(null);
      fetchCategories();
    } catch (err) {
      console.error("Lỗi khi cập nhật danh mục:", err);
      showMessage("❌ Lỗi khi cập nhật danh mục!");
    }
  };

  // 📤 Xuất Excel
  const handleExport = () => {
    window.open("https://ms365.io.vn/api/categories/export/excel", "_blank");
  };

  // ✅ PHÂN TRANG (categories -> paginatedCategories)
  const totalCats = categories.length;
  const totalCatPages = Math.max(1, Math.ceil(totalCats / catPageSize));

  useEffect(() => {
    // nếu đổi page size mà trang hiện tại vượt quá -> kéo về trang cuối hợp lệ
    if (catPage > totalCatPages) setCatPage(totalCatPages);
  }, [catPage, totalCatPages]);

  const paginatedCategories = useMemo(() => {
    const start = (catPage - 1) * catPageSize;
    return categories.slice(start, start + catPageSize);
  }, [categories, catPage, catPageSize]);

  const catPageNumbers = useMemo(() => {
    const windowSize = 5;
    let start = Math.max(1, catPage - Math.floor(windowSize / 2));
    let end = start + windowSize - 1;
    if (end > totalCatPages) {
      end = totalCatPages;
      start = Math.max(1, end - windowSize + 1);
    }
    const arr = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [catPage, totalCatPages]);

  const catFrom = totalCats === 0 ? 0 : (catPage - 1) * catPageSize + 1;
  const catTo = Math.min(catPage * catPageSize, totalCats);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        📂 Quản lý danh mục
      </h1>

      {/* 🔔 Thông báo */}
      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm font-semibold ${
            message.includes("✅") || message.includes("🗑️")
              ? "bg-green-100 text-green-800 border border-green-400"
              : "bg-red-100 text-red-700 border border-red-400"
          }`}
        >
          {message}
        </div>
      )}

      {/* 🔍 Bộ lọc nâng cao */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 border-2 border-gray-400">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center border-2 border-gray-400 rounded-lg px-3 py-2 w-full sm:w-auto flex-1">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Tìm theo tên danh mục..."
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="flex-1 outline-none"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="border-2 border-gray-400 rounded-lg px-3 py-2 text-gray-700"
          >
            <option value="">Tất cả loại</option>
            <option value="drinks">Đồ uống</option>
            <option value="foods">Đồ ăn</option>
          </select>

          <select
            value={filters.hasProducts}
            onChange={(e) =>
              setFilters({ ...filters, hasProducts: e.target.value })
            }
            className="border-2 border-gray-400 rounded-lg px-3 py-2 text-gray-700"
          >
            <option value="">Tất cả danh mục</option>
            <option value="empty">Danh mục trống</option>
            <option value="nonempty">Danh mục có sản phẩm</option>
          </select>

          <button
            onClick={handleFilter}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Lọc
          </button>

          <button
            onClick={handleExport}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
          >
            <FaDownload /> Xuất Excel
          </button>
        </div>
      </div>

      {/* 🟢 Form thêm danh mục */}
      <div className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-400 flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Tên danh mục..."
          value={newCategory.name}
          onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
          className="flex-1 border-2 border-gray-400 rounded-lg px-4 py-2"
        />
        <select
          value={newCategory.type}
          onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
          className="border-2 border-gray-400 rounded-lg px-3 py-2 text-gray-700"
        >
          <option value="drinks">Đồ uống</option>
          <option value="foods">Đồ ăn</option>
        </select>
        <button
          onClick={handleAddCategory}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          <FaPlus /> Thêm mới
        </button>
      </div>

      {/* Layout chính */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 🗂️ Danh sách danh mục */}
        <div className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-400">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3 border-b-2 border-gray-300 pb-2">
            <h2 className="text-lg font-semibold">Danh sách danh mục</h2>

            {/* ✅ chọn số danh mục / trang */}
            <select
              value={catPageSize}
              onChange={(e) => {
                setCatPageSize(Number(e.target.value));
                setCatPage(1);
              }}
              className="border-2 border-gray-300 rounded-lg px-2 py-1 text-sm text-gray-700"
              title="Số danh mục mỗi trang"
            >
              <option value={5}>5 / trang</option>
              <option value={8}>8 / trang</option>
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
            </select>
          </div>

          {loading ? (
            <p className="text-gray-500 italic">Đang tải...</p>
          ) : (
            <>
              <ul className="divide-y divide-gray-200">
                {paginatedCategories.map((cat) => (
                  <li
                    key={cat.id}
                    className={`flex items-center justify-between py-3 px-2 rounded-lg cursor-pointer transition-all ${
                      selectedCategory === cat.id
                        ? "bg-blue-50 border-l-4 border-blue-500"
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => fetchProductsByCategory(cat.id)}
                  >
                    <div>
                      <p className="font-medium text-gray-800">{cat.name}</p>
                      <p className="text-sm text-gray-500">
                        {cat.type === "drinks" ? "🥤 Đồ uống" : "🍔 Đồ ăn"} —{" "}
                        {cat.product_count} sản phẩm
                      </p>
                      {cat.total_revenue && (
                        <p className="text-xs text-green-600 font-medium">
                          💰 {Number(cat.total_revenue).toLocaleString()}đ
                        </p>
                      )}
                    </div>

                    <div className="flex gap-3 text-gray-600">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(cat);
                        }}
                      >
                        <FaEdit className="hover:text-blue-500" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(cat.id);
                        }}
                      >
                        <FaTrash className="hover:text-red-500" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* ✅ PHÂN TRANG DANH MỤC UI */}
              <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
                <div className="text-xs text-gray-600">
                  Hiển thị <b>{catFrom}</b>–<b>{catTo}</b> / <b>{totalCats}</b>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCatPage((p) => Math.max(1, p - 1))}
                    disabled={catPage === 1}
                    className={`px-2 py-1 rounded border text-sm ${
                      catPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    ◀
                  </button>

                  {catPageNumbers.map((n) => (
                    <button
                      key={n}
                      onClick={() => setCatPage(n)}
                      className={`px-2 py-1 rounded border text-sm ${
                        n === catPage
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      setCatPage((p) => Math.min(totalCatPages, p + 1))
                    }
                    disabled={catPage === totalCatPages}
                    className={`px-2 py-1 rounded border text-sm ${
                      catPage === totalCatPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    ▶
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 🧾 Danh sách sản phẩm */}
        <div className="bg-white rounded-lg shadow-md p-4 col-span-2 border-2 border-gray-400">
          <h2 className="text-lg font-semibold mb-3 border-b-2 border-gray-300 pb-2">
            {selectedCategory
              ? `Sản phẩm trong danh mục #${selectedCategory}`
              : "Chọn danh mục để xem sản phẩm"}
          </h2>

          {products.length === 0 ? (
            <p className="text-gray-500 italic">
              Không có sản phẩm nào trong danh mục này.
            </p>
          ) : (
            <table className="w-full border-2 border-gray-400 rounded-lg text-sm shadow-sm">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-400 text-left">
                  <th className="px-4 py-2 font-semibold text-gray-700">
                    Tên sản phẩm
                  </th>
                  <th className="px-4 py-2 font-semibold text-gray-700">Giá</th>
                  <th className="px-4 py-2 font-semibold text-gray-700">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-300 hover:bg-gray-50 transition-all"
                  >
                    <td className="px-4 py-2 text-gray-800">{p.name}</td>
                    <td className="px-4 py-2 text-gray-800">
                      {Number(p.price).toLocaleString()}đ
                    </td>
                    <td className="px-4 py-2 text-green-600 font-medium">
                      Đang bán
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 🪟 MODAL CHỈNH SỬA */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[400px] shadow-xl relative border-2 border-gray-400">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa danh mục</h3>
            <input
              type="text"
              value={editingCategory.name}
              onChange={(e) =>
                setEditingCategory({ ...editingCategory, name: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <select
              value={editingCategory.type}
              onChange={(e) =>
                setEditingCategory({ ...editingCategory, type: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-4"
            >
              <option value="drinks">Đồ uống</option>
              <option value="foods">Đồ ăn</option>
            </select>

            <div className="flex justify-between">
              <button
                onClick={handleSaveEdit}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Lưu
              </button>
              <button
                onClick={() => setEditingCategory(null)}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
