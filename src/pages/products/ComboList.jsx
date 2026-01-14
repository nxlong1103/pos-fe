import React, { useEffect, useMemo, useState } from "react";
import comboApi from "../../services/comboApi";
import productApi from "../../services/productApi";
import sizeApi from "../../services/sizeApi";
import { FaPlus, FaTrash, FaEdit, FaImage, FaSearch } from "react-icons/fa";

/* =========================
   ✅ foods: size_id = null
   ✅ drinks: có size_id (default 1)
========================= */
function ComboItemsPicker({ products = [], sizes = [], items = [], onChange }) {
  const [q, setQ] = useState("");

  const selectedSet = useMemo(
    () => new Set(items.map((i) => i.product_id)),
    [items]
  );

  const productMap = useMemo(() => {
    const m = new Map();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter((p) => (p.name || "").toLowerCase().includes(s));
  }, [products, q]);

  const getProductType = (p) =>
    p?.category_type || p?.type || p?.categoryType || p?.category?.type || null;

  const isDrink = (productId) => {
    const p = productMap.get(productId);
    return getProductType(p) === "drinks";
  };

  const toggle = (productId) => {
    const exists = items.find((i) => i.product_id === productId);
    if (exists) {
      onChange(items.filter((i) => i.product_id !== productId));
    } else {
      const drink = isDrink(productId);
      // ✅ drinks: default size_id = 1, foods: size_id = null
      onChange([
        ...items,
        { product_id: productId, quantity: 1, size_id: drink ? 1 : null },
      ]);
    }
  };

  const clearAll = () => onChange([]);

  const updateQty = (productId, qty) => {
    const safeQty = Math.max(1, Number(qty) || 1);
    onChange(
      items.map((i) =>
        i.product_id === productId ? { ...i, quantity: safeQty } : i
      )
    );
  };

  const updateSize = (productId, sizeId) => {
    const sid = Number(sizeId) || 1;
    onChange(
      items.map((i) =>
        i.product_id === productId ? { ...i, size_id: sid } : i
      )
    );
  };

  const remove = (productId) => {
    onChange(items.filter((i) => i.product_id !== productId));
  };

  return (
    <div className="border-2 border-gray-300 rounded-lg p-3 bg-white">
      {/* Search + clear */}
      <div className="flex gap-2 items-center mb-3">
        <div className="flex items-center gap-2 flex-1 border border-gray-300 rounded-lg px-3 py-2">
          <FaSearch className="text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm sản phẩm..."
            className="flex-1 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={clearAll}
          className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm"
        >
          Xóa chọn
        </button>
      </div>

      {/* 2 cột: List + Đã chọn */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* List sản phẩm */}
        <div className="border border-gray-200 rounded-lg max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="p-3 text-sm text-gray-500 italic">Không có sản phẩm.</p>
          ) : (
            filtered.map((p) => (
              <label
                key={p.id}
                className="flex items-center gap-2 px-3 py-2 border-b last:border-b-0 cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedSet.has(p.id)}
                  onChange={() => toggle(p.id)}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800">{p.name}</div>
                  <div className="text-xs text-gray-500">
                    {Number(p.price || 0).toLocaleString("vi-VN")}đ
                    {getProductType(p) ? ` • ${getProductType(p)}` : ""}
                  </div>
                </div>
              </label>
            ))
          )}
        </div>

        {/* Đã chọn */}
        <div className="border border-gray-200 rounded-lg max-h-72 overflow-y-auto p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold">Đã chọn: {items.length}</div>
          </div>

          {items.length === 0 ? (
            <p className="text-sm text-gray-500 italic">Chưa chọn sản phẩm nào.</p>
          ) : (
            <div className="space-y-2">
              {items.map((it) => {
                const p = productMap.get(it.product_id);
                const drink = isDrink(it.product_id);

                return (
                  <div
                    key={`${it.product_id}-${it.size_id ?? "null"}`}
                    className="border border-gray-200 rounded-lg px-2 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {p?.name || `#${it.product_id}`}
                        </div>
                        <div className="text-xs text-gray-500">
                          {Number(p?.price || 0).toLocaleString("vi-VN")}đ
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={it.quantity}
                          onChange={(e) => updateQty(it.product_id, e.target.value)}
                          className="w-20 border border-gray-300 rounded-lg px-2 py-1 text-right"
                          title="Số lượng"
                        />
                        <button
                          type="button"
                          onClick={() => remove(it.product_id)}
                          className="px-2 py-1 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm"
                          title="Gỡ"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {/* ✅ CHỈ DRINKS mới hiển thị Size */}
                    {drink && (
                      <div className="mt-2 text-sm flex items-center gap-2">
                        <span className="text-gray-600">Size:</span>

                        <select
                          value={it.size_id || 1}
                          onChange={(e) => updateSize(it.product_id, e.target.value)}
                          className="border border-gray-300 rounded-lg px-2 py-1"
                        >
                          {sizes.length === 0 ? (
                            <option value={1}>S</option>
                          ) : (
                            sizes.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} (x{s.multiplier})
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ComboList() {
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const [newCombo, setNewCombo] = useState({
    name: "",
    price: "",
    image: null,
    items: [],
  });

  const [editCombo, setEditCombo] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchCombos();
    fetchProducts();
    fetchSizes();
  }, []);

  const fetchCombos = async () => {
    try {
      setLoading(true);
      const res = await comboApi.getAll();
      setCombos(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải combo:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await productApi.getAll();
      setProducts(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải sản phẩm:", err);
    }
  };

  const fetchSizes = async () => {
    try {
      const res = await sizeApi.getAll();
      setSizes(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải size:", err);
    }
  };

  const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + "đ";

  const productMap = useMemo(() => {
    const m = new Map();
    (products || []).forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const getProductType = (p) =>
    p?.category_type || p?.type || p?.categoryType || p?.category?.type || null;

  const isDrink = (productId) => {
    const p = productMap.get(productId);
    return getProductType(p) === "drinks";
  };

  // 🟢 Thêm combo
  const handleAdd = async () => {
    if (!newCombo.name || !newCombo.price) {
      setMessage("⚠️ Vui lòng nhập tên và giá combo!");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    const isDuplicate = combos.some(
      (c) => c.name.trim().toLowerCase() === newCombo.name.trim().toLowerCase()
    );
    if (isDuplicate) {
      setMessage("❌ Tên combo này đã tồn tại, vui lòng nhập tên khác!");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    const formData = new FormData();
    formData.append("name", newCombo.name);
    formData.append("price", newCombo.price);
    if (newCombo.image) formData.append("image", newCombo.image);

    // ✅ gửi items: drinks có size_id, foods size_id = null
    const safeItems = (newCombo.items || []).map((i) => {
      const drink = isDrink(Number(i.product_id));
      return {
        product_id: Number(i.product_id),
        quantity: Math.max(1, Number(i.quantity) || 1),
        size_id: drink ? Number(i.size_id) || 1 : null,
      };
    });
    formData.append("items", JSON.stringify(safeItems));

    try {
      await comboApi.add(formData);
      setMessage("✅ Thêm combo thành công!");
      setNewCombo({ name: "", price: "", image: null, items: [] });
      fetchCombos();
    } catch (err) {
      console.error("❌ Lỗi khi thêm combo:", err);
      setMessage("❌ Lỗi khi thêm combo!");
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // 🟢 Xóa combo
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa combo này?")) return;
    try {
      await comboApi.delete(id);
      setMessage("🗑️ Đã xóa combo!");
      fetchCombos();
    } catch {
      setMessage("❌ Lỗi khi xóa combo!");
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // 🟢 Mở form chỉnh sửa combo
  const openEditModal = (combo) => {
    // ✅ foods giữ null; drinks fallback 1
    const normalizedItems = (combo.items || []).map((i) => ({
      product_id: i.product_id,
      quantity: Math.max(1, Number(i.quantity || 1)),
      size_id: i.category_type === "drinks" ? Number(i.size_id) || 1 : null,
    }));

    setEditCombo({
      ...combo,
      items: normalizedItems,
      oldImage: typeof combo.image === "string" ? combo.image : null,
    });
    setPreviewImage(null);
  };

  // 🟢 Lưu combo sau khi chỉnh sửa
  const handleSaveEdit = async () => {
    if (!editCombo) return;

    const formData = new FormData();
    formData.append("name", editCombo.name);
    formData.append("price", editCombo.price);

    // ✅ luôn gửi oldImage để tránh mất ảnh
    formData.append("oldImage", editCombo.oldImage || "");

    // ✅ chỉ gửi image nếu là File
    if (editCombo.image instanceof File) formData.append("image", editCombo.image);

    // ✅ items: drinks có size_id; foods size_id null
    const safeItems = (editCombo.items || []).map((i) => {
      const drink = isDrink(Number(i.product_id));
      return {
        product_id: Number(i.product_id),
        quantity: Math.max(1, Number(i.quantity) || 1),
        size_id: drink ? Number(i.size_id) || 1 : null,
      };
    });
    formData.append("items", JSON.stringify(safeItems));

    try {
      await comboApi.update(editCombo.id, formData);
      setMessage("✅ Cập nhật combo thành công!");
      setEditCombo(null);
      fetchCombos();
    } catch (err) {
      console.error("❌ Lỗi khi cập nhật combo:", err);
      setMessage("❌ Lỗi khi cập nhật combo!");
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen ">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          🥤 Quản lý Combo
        </h1>
        {message && (
          <div
            className={`px-4 py-2 rounded-lg font-semibold ${
              message.includes("✅") || message.includes("🗑️")
                ? "bg-green-100 text-green-800 border border-green-400"
                : "bg-red-100 text-red-700 border border-red-400"
            }`}
          >
            {message}
          </div>
        )}
      </div>

      {/* Form thêm combo */}
      <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-400 mb-6">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Tên combo..."
            value={newCombo.name}
            onChange={(e) => setNewCombo({ ...newCombo, name: e.target.value })}
            className="flex-1 border-2 border-gray-400 rounded-lg px-4 py-2"
          />
          <input
            type="number"
            placeholder="Giá..."
            value={newCombo.price}
            onChange={(e) => setNewCombo({ ...newCombo, price: e.target.value })}
            className="w-40 border-2 border-gray-400 rounded-lg px-4 py-2"
          />
          <label className="flex items-center gap-2 cursor-pointer">
            <FaImage className="text-gray-600" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setNewCombo({ ...newCombo, image: e.target.files[0] })
              }
              className="hidden"
            />
            {newCombo.image && (
              <span className="text-sm text-green-600 font-medium">
                {newCombo.image.name}
              </span>
            )}
          </label>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <FaPlus /> Thêm combo
          </button>
        </div>

        {/* Chọn sản phẩm + size */}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Chọn sản phẩm trong combo:</h4>
          <ComboItemsPicker
            products={products}
            sizes={sizes}
            items={newCombo.items}
            onChange={(items) => setNewCombo({ ...newCombo, items })}
          />
        </div>
      </div>

      {/* Danh sách combo */}
      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">Danh sách combo</h2>
          <div className="flex items-center gap-2">
            <FaSearch className="text-gray-500" />
            <input
              type="text"
              placeholder="Tìm combo..."
              className="border-2 border-gray-400 rounded-lg px-3 py-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : (
          <table className="w-full border-2 border-gray-400 text-sm rounded-md overflow-hidden">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="p-2 border-2 border-gray-400 text-center">#</th>
                <th className="p-2 border-2 border-gray-400 text-center">Ảnh</th>
                <th className="p-2 border-2 border-gray-400">Tên combo</th>
                <th className="p-2 border-2 border-gray-400">Giá</th>
                <th className="p-2 border-2 border-gray-400">
                  Sản phẩm trong combo
                </th>
                <th className="p-2 border-2 border-gray-400 text-center">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {combos
                .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
                .map((combo, index) => (
                  <tr
                    key={combo.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="p-2 border-2 border-gray-300 text-center">
                      {index + 1}
                    </td>
                    <td className="p-2 border-2 border-gray-300 text-center">
                      {combo.image ? (
                        <img
                          src={`https://ms365.io.vn/uploads/${combo.image}`}
                          alt={combo.name}
                          className="w-14 h-14 rounded object-cover mx-auto border border-gray-300"
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="p-2 border-2 border-gray-300 font-semibold text-gray-800">
                      {combo.name}
                    </td>
                    <td className="p-2 border-2 border-gray-300 text-blue-700 font-medium">
                      {formatPrice(combo.price)}
                    </td>
                    <td className="p-2 border-2 border-gray-300">
                      {combo.items?.length ? (
                        combo.items.map((i) => (
                          <div
                            key={`${i.product_id}-${i.size_id ?? "null"}`}
                            className="flex items-center gap-2 mb-1 border-b border-gray-200 pb-1"
                          >
                            {i.image && (
                              <img
                                src={`https://ms365.io.vn/uploads/${i.image}`}
                                alt={i.name}
                                className="w-8 h-8 rounded object-cover border border-gray-300"
                              />
                            )}
                            <span className="text-gray-700">
                              {i.name} × {i.quantity}
                              {i.category_type === "drinks"
                                ? ` • Size ${i.size_name || "S"}`
                                : ""}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400 italic">Không có</span>
                      )}
                    </td>
                    <td className="p-2 border-2 border-gray-300 text-center">
                      <button
                        onClick={() => openEditModal(combo)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(combo.id)}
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

      {/* MODAL CHỈNH SỬA COMBO */}
      {editCombo && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[720px] shadow-xl relative border-2 border-gray-400">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa combo</h3>

            <div className="text-center mb-4">
              <img
                src={
                  previewImage
                    ? previewImage
                    : editCombo?.image && typeof editCombo.image === "string"
                    ? `https://ms365.io.vn/uploads/${editCombo.image}`
                    : "https://via.placeholder.com/96"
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
                    if (!file) return;
                    setEditCombo({ ...editCombo, image: file });
                    setPreviewImage(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
                Đổi ảnh
              </label>
            </div>

            <input
              type="text"
              value={editCombo.name}
              onChange={(e) => setEditCombo({ ...editCombo, name: e.target.value })}
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <input
              type="number"
              value={editCombo.price}
              onChange={(e) => setEditCombo({ ...editCombo, price: e.target.value })}
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />

            <h4 className="text-sm font-medium mb-2">Chọn sản phẩm:</h4>
            <ComboItemsPicker
              products={products}
              sizes={sizes}
              items={editCombo.items}
              onChange={(items) => setEditCombo({ ...editCombo, items })}
            />

            <div className="flex justify-between mt-4">
              <button
                onClick={handleSaveEdit}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Lưu
              </button>
              <button
                onClick={() => setEditCombo(null)}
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
