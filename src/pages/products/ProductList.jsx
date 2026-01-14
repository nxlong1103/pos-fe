/* eslint-disable no-unused-vars */
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import axiosClient from "../../api/axiosClient";
import productApi from "../../services/productApi";
import categoryApi from "../../services/categoryApi";
import materialApi from "../../services/materialApi";
import {
  FaCogs,
  FaEdit,
  FaTrash,
  FaPlus,
  FaDownload,
  FaImage,
} from "react-icons/fa";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const nameInputRef = useRef(null);

  const [materials, setMaterials] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productMaterials, setProductMaterials] = useState([]);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // ✅ PHÂN TRANG
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    category_id: "",
    status: "active",
    image: null,
  });

  // 🟢 Hiển thị thông báo
  const showMessage = useCallback((msg) => {
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setMessage(""), 3500);
  }, []);

  // 🧩 Lấy danh sách sản phẩm
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await productApi.getAll();
      setProducts(res.data || []);
      if (res.message) showMessage(res.message);
    } catch (err) {
      console.error("❌ Lỗi khi tải sản phẩm:", err);
      showMessage(
        err.response?.data?.message || "❌ Không thể tải danh sách sản phẩm!"
      );
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  // 🧩 Lấy danh mục
  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryApi.getAll();
      setCategories(res.data || []);
      if (res.message) showMessage(res.message);
    } catch (err) {
      console.error("❌ Lỗi khi tải danh mục:", err);
      showMessage(err.response?.data?.message || "❌ Không thể tải danh mục!");
    }
  }, [showMessage]);

  // 🧩 Lấy danh sách size
  const fetchSizes = useCallback(async () => {
    try {
      const res = await productApi.getSizes();
      setSizes(res.data || []);
      if (res.message) showMessage(res.message);
    } catch (err) {
      console.error("❌ Lỗi khi tải size:", err);
      showMessage(err.response?.data?.message || "❌ Không thể tải size!");
    }
  }, [showMessage]);

  // 🟢 useEffect chuẩn
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSizes();
  }, [fetchProducts, fetchCategories, fetchSizes]);

  // 🧩 Lấy danh sách nguyên liệu
  const fetchMaterials = async () => {
    try {
      const res = await materialApi.getAll();
      setMaterials(res.data || []);
    } catch (err) {
      showMessage(err.response?.data?.message || "❌ Lỗi khi tải nguyên liệu!");
    }
  };

  // 🧩 Lấy định mức của sản phẩm
  const fetchProductMaterials = async (productId) => {
    try {
      const res = await axiosClient.get(
        `/admin/products/${productId}/materials`
      );
      setProductMaterials(res.data || []);
    } catch (err) {
      showMessage(
        err.response?.data?.message || "❌ Lỗi khi lấy định mức sản phẩm!"
      );
    }
  };

  // 🟢 Thêm sản phẩm
  const handleAdd = async () => {
    const { name, price, category_id } = newProduct;
    if (!name || !price || !category_id) {
      showMessage("⚠️ Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const isDuplicate = products.some(
      (p) => p.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    if (isDuplicate) {
      showMessage("❌ Tên sản phẩm đã tồn tại!");
      return;
    }

    const formData = new FormData();
    Object.entries(newProduct).forEach(([key, value]) => {
      if (value !== null) formData.append(key, value);
    });

    try {
      const res = await productApi.add(formData);
      showMessage(res.data?.message || "✅ Thêm sản phẩm thành công!");
      setNewProduct({
        name: "",
        price: "",
        category_id: "",
        status: "active",
        image: null,
      });
      setCurrentPage(1);
      fetchProducts();
    } catch (err) {
      showMessage(err.response?.data?.message || "❌ Lỗi khi thêm sản phẩm!");
    }
  };

  // 🟢 Mở modal chỉnh sửa
  const openEditModal = useCallback((product) => {
    setEditingProduct(product);
    setPreviewImage(null);
  }, []);

  // 🟢 Cập nhật sản phẩm
  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    const formData = new FormData();
    formData.append("name", editingProduct.name);
    formData.append("price", editingProduct.price);
    formData.append("category_id", editingProduct.category_id);
    formData.append("status", editingProduct.status);
    if (editingProduct.image) formData.append("image", editingProduct.image);

    try {
      const res = await productApi.update(editingProduct.id, formData);
      showMessage(res.data?.message || "✅ Cập nhật sản phẩm thành công!");
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      showMessage(err.response?.data?.message || "❌ Lỗi khi cập nhật sản phẩm!");
    }
  };

  // 🟢 Xóa sản phẩm
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
    try {
      const res = await productApi.delete(id);
      showMessage(res.data?.message || "🗑️ Đã xóa sản phẩm thành công!");
      fetchProducts();
    } catch (err) {
      showMessage(err.response?.data?.message || "❌ Không thể xóa sản phẩm!");
    }
  };

  const handleExport = async () => {
    try {
      await productApi.exportExcel();
      showMessage("✅ Xuất file Excel thành công!");
    } catch (err) {
      showMessage("❌ Lỗi khi xuất Excel!");
    }
  };

  const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + "đ";

  // ✅ LỌC TRƯỚC - PHÂN TRANG SAU
  const filteredProducts = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (products || []).filter((p) => {
      const matchName = (p.name || "").toLowerCase().includes(s);
      const matchCategory = filterCategory
        ? p.category_name === filterCategory
        : true;
      return matchName && matchCategory;
    });
  }, [products, search, filterCategory]);

  // Khi search / filter đổi -> quay về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterCategory, pageSize]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Nếu xóa dữ liệu làm currentPage bị vượt -> kéo về trang cuối hợp lệ
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const pageNumbers = useMemo(() => {
    // hiển thị tối đa 5 trang
    const windowSize = 5;
    let start = Math.max(1, currentPage - Math.floor(windowSize / 2));
    let end = start + windowSize - 1;
    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - windowSize + 1);
    }
    const arr = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [currentPage, totalPages]);

  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalItems);

  // ======================= RENDER =======================
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          🍵 Quản lý sản phẩm
        </h1>
        <button
          onClick={handleExport}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
        >
          <FaDownload /> Xuất Excel
        </button>
      </div>

      {/* THÔNG BÁO */}
      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg font-semibold text-sm ${
            message.includes("✅") || message.includes("🗑️")
              ? "bg-green-100 text-green-800 border border-green-400"
              : "bg-red-100 text-red-700 border border-red-400"
          }`}
        >
          {message}
        </div>
      )}

      {/* FORM THÊM SẢN PHẨM */}
      <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-400 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={nameInputRef}
            type="text"
            placeholder="Tên sản phẩm..."
            value={newProduct.name}
            onChange={(e) =>
              setNewProduct({ ...newProduct, name: e.target.value })
            }
            className="flex-1 border-2 border-gray-400 rounded-lg px-4 py-2"
          />
          <input
            type="number"
            placeholder="Giá..."
            value={newProduct.price}
            onChange={(e) =>
              setNewProduct({ ...newProduct, price: e.target.value })
            }
            className="w-40 border-2 border-gray-400 rounded-lg px-4 py-2"
          />
          <select
            value={newProduct.category_id}
            onChange={(e) =>
              setNewProduct({ ...newProduct, category_id: e.target.value })
            }
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="">Chọn danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Upload hình */}
          <label className="flex items-center gap-2 cursor-pointer">
            <FaImage className="text-gray-600" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setNewProduct({ ...newProduct, image: e.target.files[0] })
              }
              className="hidden"
            />
            {newProduct.image && (
              <span className="text-sm text-green-600 font-medium">
                {newProduct.image.name}
              </span>
            )}
          </label>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <FaPlus /> Thêm sản phẩm
          </button>
        </div>
      </div>

      {/* DANH SÁCH SẢN PHẨM */}
      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4">
        {/* Bộ lọc */}
        <div className="flex flex-wrap gap-3 items-center mb-4">
          <input
            type="text"
            placeholder="Tìm sản phẩm..."
            onChange={(e) => setSearch(e.target.value)}
            value={search}
            className="flex-1 border-2 border-gray-400 rounded-lg px-3 py-2"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          {/* ✅ chọn số dòng/trang */}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
            title="Số dòng mỗi trang"
          >
            <option value={10}>10 / trang</option>
            <option value={20}>20 / trang</option>
            <option value={50}>50 / trang</option>
            <option value={100}>100 / trang</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setFilterCategory("");
              setCurrentPage(1);
            }}
            className="bg-gray-300 px-3 py-2 rounded-lg hover:bg-gray-400"
          >
            🧹 Làm mới
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 italic">Đang tải dữ liệu...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-gray-500 italic">Không có sản phẩm nào.</p>
        ) : (
          <>
            <table className="w-full text-sm border-2 border-gray-400 rounded-lg overflow-hidden">
              <thead className="bg-gray-200 border-2 border-gray-400">
                <tr>
                  <th className="border-2 border-gray-400 px-4 py-2">#</th>
                  <th className="border-2 border-gray-400 px-4 py-2">Ảnh</th>
                  <th className="border-2 border-gray-400 px-4 py-2">Tên</th>
                  <th className="border-2 border-gray-400 px-4 py-2">
                    Danh mục
                  </th>
                  <th className="border-2 border-gray-400 px-4 py-2">Giá</th>
                  <th className="border-2 border-gray-400 px-4 py-2">
                    Trạng thái
                  </th>
                  <th className="border-2 border-gray-400 px-4 py-2 text-center">
                    Hành động
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedProducts.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    {/* ✅ STT theo trang */}
                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {p.image ? (
                        <img
                          src={`https://ms365.io.vn/uploads/${p.image}`}
                          alt={p.name}
                          className="w-14 h-14 object-cover rounded-lg mx-auto border border-gray-300"
                        />
                      ) : (
                        <span className="text-gray-400 italic">Không có</span>
                      )}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2">
                      {p.name}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2">
                      {p.category_name}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2 text-blue-700 font-medium">
                      {formatPrice(p.price)}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {p.status === "active" ? (
                        <span className="text-green-600 font-medium">
                          Đang bán
                        </span>
                      ) : (
                        <span className="text-gray-400 line-through">
                          Ngừng
                        </span>
                      )}
                    </td>

                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      <button
                        onClick={() => openEditModal(p)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <FaEdit />
                      </button>

                      {/* Nút mở modal định mức nguyên liệu */}
                      <button
                        onClick={() => {
                          setSelectedProduct(p);
                          fetchMaterials();
                          fetchProductMaterials(p.id);
                          setShowMaterialModal(true);
                        }}
                        className="text-green-600 hover:text-green-800 mr-3"
                        title="Định mức nguyên liệu"
                      >
                        <FaCogs />
                      </button>

                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ✅ PHÂN TRANG UI */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <div className="text-sm text-gray-600">
                Hiển thị <b>{showingFrom}</b>–<b>{showingTo}</b> / <b>{totalItems}</b>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded border ${
                    currentPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  ◀ Prev
                </button>

                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    onClick={() => setCurrentPage(n)}
                    className={`px-3 py-1 rounded border ${
                      n === currentPage
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    {n}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded border ${
                    currentPage === totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  Next ▶
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 🧩 QUẢN LÝ SIZE (có multiplier) */}
      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4 mt-6">
        <h2 className="text-lg font-semibold mb-3 border-b-2 border-gray-300 pb-2">
          ⚙️ Quản lý Size sản phẩm
        </h2>

        {/* FORM THÊM SIZE */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <input
            type="text"
            placeholder="Tên size (VD: Nhỏ, Vừa, Lớn...)"
            className="flex-1 border-2 border-gray-400 rounded-lg px-4 py-2"
            id="size-name"
          />
          <input
            type="number"
            placeholder="Giá thêm..."
            className="w-40 border-2 border-gray-400 rounded-lg px-4 py-2"
            id="size-price"
          />
          <input
            type="number"
            step="0.1"
            placeholder="Hệ số nguyên liệu (VD: 1.0, 1.3...)"
            className="w-40 border-2 border-gray-400 rounded-lg px-4 py-2"
            id="size-multiplier"
          />
          <button
            onClick={async () => {
              const name = document.getElementById("size-name").value.trim();
              const price = Number(document.getElementById("size-price").value);
              const multiplier = Number(
                document.getElementById("size-multiplier").value
              );

              if (!name || isNaN(price) || isNaN(multiplier)) {
                return showMessage("⚠️ Nhập đủ Tên, Giá và Hệ số hợp lệ!");
              }

              const isDuplicate = sizes.some(
                (s) => s.name.trim().toLowerCase() === name.toLowerCase()
              );
              if (isDuplicate) return showMessage("❌ Tên size đã tồn tại!");

              try {
                await productApi.addSize({
                  name,
                  price_modifier: price,
                  multiplier,
                });
                showMessage("✅ Thêm size thành công!");
                fetchSizes();
                document.getElementById("size-name").value = "";
                document.getElementById("size-price").value = "";
                document.getElementById("size-multiplier").value = "";
              } catch (err) {
                showMessage("❌ Lỗi khi thêm size!");
              }
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <FaPlus /> Thêm size
          </button>
        </div>

        {/* DANH SÁCH SIZE */}
        {sizes.length === 0 ? (
          <p className="text-gray-500 italic">Không có size nào.</p>
        ) : (
          <table className="w-full text-sm border-2 border-gray-400 rounded-lg overflow-hidden">
            <thead className="bg-gray-200 border-2 border-gray-400">
              <tr>
                <th className="border-2 border-gray-400 px-4 py-2">#</th>
                <th className="border-2 border-gray-400 px-4 py-2">Tên size</th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">
                  Giá thêm
                </th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">
                  Hệ số nguyên liệu (×)
                </th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((s, i) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="border-2 border-gray-400 px-4 py-2 text-center">
                    {i + 1}
                  </td>
                  <td className="border-2 border-gray-400 px-4 py-2">
                    {s.name}
                  </td>
                  <td className="border-2 border-gray-400 px-4 py-2 text-center text-blue-700 font-medium">
                    +{Number(s.price_modifier || 0).toLocaleString("vi-VN")}₫
                  </td>
                  <td className="border-2 border-gray-400 px-4 py-2 text-center font-semibold text-gray-700">
                    ×{Number(s.multiplier || 1.0).toFixed(2)}
                  </td>
                  <td className="border-2 border-gray-400 px-4 py-2 text-center">
                    {/* Nút sửa */}
                    <button
                      onClick={async () => {
                        const newName = prompt("Nhập tên size mới:", s.name);
                        if (!newName) return;
                        const newPrice = prompt(
                          "Nhập giá thêm mới:",
                          s.price_modifier || 0
                        );
                        const newMultiplier = prompt(
                          "Nhập hệ số mới (VD: 1.2):",
                          s.multiplier || 1.0
                        );
                        if (isNaN(newPrice) || isNaN(newMultiplier))
                          return alert("Giá và hệ số phải là số!");
                        try {
                          await productApi.updateSize(s.id, {
                            name: newName,
                            price_modifier: Number(newPrice),
                            multiplier: Number(newMultiplier),
                          });
                          showMessage("✅ Cập nhật size thành công!");
                          fetchSizes();
                        } catch {
                          showMessage("❌ Lỗi khi cập nhật size!");
                        }
                      }}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                    >
                      <FaEdit />
                    </button>

                    {/* Nút xóa */}
                    <button
                      onClick={async () => {
                        if (
                          window.confirm("Bạn có chắc muốn xóa size này không?")
                        ) {
                          try {
                            await productApi.deleteSize(s.id);
                            showMessage("🗑️ Xóa size thành công!");
                            fetchSizes();
                          } catch {
                            showMessage("❌ Không thể xóa size!");
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL CHỈNH SỬA SẢN PHẨM */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-xl relative border-2 border-gray-400">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa sản phẩm</h3>

            <div className="text-center mb-4">
              <img
                src={
                  previewImage
                    ? previewImage
                    : `https://ms365.io.vn/uploads/${editingProduct.image}`
                }
                alt=""
                className="w-24 h-24 mx-auto rounded-lg object-cover mb-2 border-2 border-gray-300"
              />
              <label className="text-blue-600 text-sm cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    setEditingProduct({ ...editingProduct, image: file });
                    setPreviewImage(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
                Đổi ảnh
              </label>
            </div>

            <input
              type="text"
              value={editingProduct.name}
              onChange={(e) =>
                setEditingProduct({ ...editingProduct, name: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <input
              type="number"
              value={editingProduct.price}
              onChange={(e) =>
                setEditingProduct({ ...editingProduct, price: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <select
              value={editingProduct.category_id}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  category_id: e.target.value,
                })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={editingProduct.status}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  status: e.target.value,
                })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>

            <div className="flex justify-between mt-4">
              <button
                onClick={handleSaveEdit}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Lưu
              </button>
              <button
                onClick={() => setEditingProduct(null)}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🧩 MODAL ĐỊNH MỨC NGUYÊN LIỆU */}
      {showMaterialModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[500px] border-2 border-gray-400">
            <h2 className="text-lg font-semibold mb-3">
              ⚙️ Định mức nguyên liệu — {selectedProduct?.name}
            </h2>

            {materials.length === 0 ? (
              <p className="italic text-gray-500">Không có nguyên liệu trong kho</p>
            ) : (
              <div className="max-h-[300px] overflow-y-auto">
                {materials.map((m) => {
                  const exist = productMaterials.find(
                    (x) => x.material_id === m.id
                  );
                  return (
                    <div
                      key={m.id}
                      className="flex justify-between items-center mb-2"
                    >
                      <span>
                        {m.name} ({m.unit})
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        placeholder="Định lượng"
                        value={exist ? exist.quantity_per_unit : ""}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          if (exist) {
                            exist.quantity_per_unit = value;
                            setProductMaterials([...productMaterials]);
                          } else {
                            setProductMaterials([
                              ...productMaterials,
                              { material_id: m.id, quantity_per_unit: value },
                            ]);
                          }
                        }}
                        className="w-24 border border-gray-400 rounded px-2 py-1 text-right"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end mt-4 gap-3">
              <button
                onClick={() => setShowMaterialModal(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  await axiosClient.put(`/admin/products/${selectedProduct.id}`, {
                    ...selectedProduct,
                    materials: productMaterials.filter(
                      (m) => m.quantity_per_unit > 0
                    ),
                  });
                  setShowMaterialModal(false);
                  alert("✅ Cập nhật định mức thành công!");
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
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
