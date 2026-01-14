/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import toppingApi from "../../services/toppingApi";
import { FaEdit, FaTrash, FaPlus, FaImage, FaCogs } from "react-icons/fa";
import axiosClient from "../../api/axiosClient";
import materialApi from "../../services/materialApi";

export default function ToppingList() {
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [newTopping, setNewTopping] = useState({
    name: "",
    price: "",
    status: "active",
    image: null,
  });

  const [editingTopping, setEditingTopping] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [search, setSearch] = useState("");
  const [materials, setMaterials] = useState([]);
  const [toppingMaterials, setToppingMaterials] = useState([]);
  const [selectedTopping, setSelectedTopping] = useState(null);
  const [showMaterialModal, setShowMaterialModal] = useState(false);

  // 🟢 Load danh sách topping
  useEffect(() => {
    fetchToppings();
  }, []);

  const fetchToppings = async () => {
    try {
      setLoading(true);
      const res = await toppingApi.getAll();
      setToppings(res.data || []);
    } catch (err) {
      console.error("Lỗi khi lấy topping:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🧩 Lấy danh sách nguyên liệu
  const fetchMaterials = async () => {
    try {
      const res = await materialApi.getAll();
      setMaterials(res.data || []);
    } catch (err) {
      console.error("Lỗi khi lấy nguyên liệu:", err);
    }
  };

  // 🧩 Lấy định mức topping
  const fetchToppingMaterials = async (toppingId) => {
    try {
      const res = await axiosClient.get(`/admin/toppings/${toppingId}/materials`);
      setToppingMaterials(res.data || []);
    } catch (err) {
      console.error("Lỗi khi lấy định mức topping:", err);
    }
  };

  // 🟢 Thông báo 3s
  const showMessage = (msg) => {
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setMessage(""), 3000);
  };

  // 🟢 Thêm topping
const handleAdd = async () => {
  if (!newTopping.name || !newTopping.price) {
    showMessage("⚠️ Vui lòng nhập đầy đủ thông tin topping!");
    return;
  }

  const formData = new FormData();
  formData.append("name", newTopping.name);
  formData.append("price", newTopping.price);
  formData.append("status", newTopping.status);
  if (newTopping.image) formData.append("image", newTopping.image);

  try {
    await toppingApi.add(formData);
    showMessage("✅ Thêm topping thành công!");
    setNewTopping({ name: "", price: "", status: "active", image: null });
    fetchToppings();
  } catch (err) {
    console.error("❌ Lỗi khi thêm topping:", err);
    showMessage("❌ Không thể thêm topping!");
  }
};


  // 🟢 Mở modal chỉnh sửa
  const openEditModal = (t) => {
    setEditingTopping(t);
    setPreviewImage(null);
  };

  // 🟢 Lưu chỉnh sửa topping
const handleSaveEdit = async () => {
  if (!editingTopping) return;

  const formData = new FormData();
  formData.append("name", editingTopping.name);
  formData.append("price", editingTopping.price);
  formData.append("status", editingTopping.status);
  if (editingTopping.image instanceof File)
    formData.append("image", editingTopping.image);

  try {
    await toppingApi.update(editingTopping.id, formData);
    showMessage("✅ Cập nhật topping thành công!");
    setEditingTopping(null);
    fetchToppings();
  } catch (err) {
    console.error("❌ Lỗi khi cập nhật topping:", err);
    showMessage("❌ Lỗi khi cập nhật topping!");
  }
};


  // 🟢 Xóa topping
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa topping này không?")) return;
    try {
      await toppingApi.delete(id);
      fetchToppings();
      showMessage("🗑️ Xóa topping thành công!");
    } catch (err) {
      showMessage("❌ Không thể xóa topping!");
    }
  };

  const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + "đ";

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          🍧 Quản lý Topping
        </h1>
      </div>

      {/* THÔNG BÁO */}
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

      {/* FORM THÊM TOPPING */}
      <div className="bg-white p-4 rounded-lg shadow-md border-2 border-gray-400 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Tên topping..."
            value={newTopping.name}
            onChange={(e) => setNewTopping({ ...newTopping, name: e.target.value })}
            className="flex-1 border-2 border-gray-400 rounded-lg px-4 py-2"
          />
          <input
            type="number"
            placeholder="Giá..."
            value={newTopping.price}
            onChange={(e) => setNewTopping({ ...newTopping, price: e.target.value })}
            className="w-40 border-2 border-gray-400 rounded-lg px-4 py-2"
          />

          {/* Upload ảnh */}
          <label className="flex items-center gap-2 cursor-pointer">
            <FaImage className="text-gray-600" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setNewTopping({ ...newTopping, image: e.target.files[0] })
              }
              className="hidden"
            />
            {newTopping.image && (
              <span className="text-sm text-green-600 font-medium">
                {newTopping.image.name}
              </span>
            )}
          </label>

          <select
            value={newTopping.status}
            onChange={(e) => setNewTopping({ ...newTopping, status: e.target.value })}
            className="border-2 border-gray-400 rounded-lg px-3 py-2"
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <FaPlus /> Thêm topping
          </button>
        </div>
      </div>

      {/* DANH SÁCH TOPPING */}
      <div className="bg-white rounded-lg shadow-md border-2 border-gray-400 p-4">
        <h2 className="text-lg font-semibold mb-3 border-b-2 border-gray-300 pb-2">
          Danh sách topping
        </h2>

        {/* THANH TÌM KIẾM */}
        <div className="flex flex-wrap gap-3 items-center mb-4">
          <input
            type="text"
            placeholder="Tìm topping..."
            onChange={(e) => setSearch(e.target.value)}
            value={search}
            className="flex-1 border-2 border-gray-400 rounded-lg px-3 py-2"
          />
          <button
            onClick={() => setSearch("")}
            className="bg-gray-300 px-3 py-2 rounded-lg hover:bg-gray-400"
          >
            🧹 Làm mới
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 italic">Đang tải dữ liệu...</p>
        ) : toppings.length === 0 ? (
          <p className="text-gray-500 italic">Không có topping nào.</p>
        ) : (
          <table className="w-full text-sm border-2 border-gray-400 rounded-lg overflow-hidden">
            <thead className="bg-gray-200 border-2 border-gray-400">
              <tr>
                <th className="border-2 border-gray-400 px-4 py-2">#</th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">Ảnh</th>
                <th className="border-2 border-gray-400 px-4 py-2">Tên topping</th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">Giá</th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">Trạng thái</th>
                <th className="border-2 border-gray-400 px-4 py-2 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {toppings
                .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
                .map((t, index) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {t.image ? (
                        <img
                          src={t.image ? `https://ms365.io.vn/uploads/${t.image}` : ""}
                          alt={t.name}
                          className="w-14 h-14 object-cover rounded-lg mx-auto border border-gray-300"
                        />
                      ) : (
                        <span className="text-gray-400 italic">Không có</span>
                      )}
                    </td>
                    <td className="border-2 border-gray-400 px-4 py-2">{t.name}</td>
                    <td className="border-2 border-gray-400 px-4 py-2 text-center text-blue-700 font-medium">
                      {formatPrice(t.price)}
                    </td>
                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      {t.status === "active" ? (
                        <span className="text-green-600 font-medium">Đang bán</span>
                      ) : (
                        <span className="text-gray-400 line-through">Ngừng</span>
                      )}
                    </td>
                    <td className="border-2 border-gray-400 px-4 py-2 text-center">
                      <button
                        onClick={() => openEditModal(t)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedTopping(t);
                          fetchMaterials();
                          fetchToppingMaterials(t.id);
                          setShowMaterialModal(true);
                        }}
                        className="text-green-600 hover:text-green-800 mr-3"
                        title="Định mức nguyên liệu"
                      >
                        <FaCogs />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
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

      {/* MODAL CHỈNH SỬA TOPPING */}
      {editingTopping && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-xl relative border-2 border-gray-400">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa topping</h3>

            <div className="text-center mb-4">
              <img
                src={
                  previewImage
                    ? previewImage
                    : editingTopping?.image
                    ? `https://ms365.io.vn/uploads/${editingTopping.image}`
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
                    setEditingTopping({ ...editingTopping, image: file });
                    setPreviewImage(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
                Đổi ảnh
              </label>
            </div>

            <input
              type="text"
              value={editingTopping.name}
              onChange={(e) =>
                setEditingTopping({ ...editingTopping, name: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <input
              type="number"
              value={editingTopping.price}
              onChange={(e) =>
                setEditingTopping({ ...editingTopping, price: e.target.value })
              }
              className="w-full border-2 border-gray-400 px-3 py-2 rounded mb-3"
            />
            <select
              value={editingTopping.status}
              onChange={(e) =>
                setEditingTopping({ ...editingTopping, status: e.target.value })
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
                onClick={() => setEditingTopping(null)}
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
              ⚙️ Định mức nguyên liệu — {selectedTopping?.name}
            </h2>

            {materials.length === 0 ? (
              <p className="italic text-gray-500">Không có nguyên liệu trong kho</p>
            ) : (
              <div className="max-h-[300px] overflow-y-auto">
                {materials.map((m) => {
                  const exist = toppingMaterials.find((x) => x.material_id === m.id);
                  return (
                    <div key={m.id} className="flex justify-between items-center mb-2">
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
                            setToppingMaterials([...toppingMaterials]);
                          } else {
                            setToppingMaterials([
                              ...toppingMaterials,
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
                  await axiosClient.put(`/admin/toppings/${selectedTopping.id}/materials`, {
                    materials: toppingMaterials.filter((m) => m.quantity_per_unit > 0),
                  });
                  setShowMaterialModal(false);
                  alert("✅ Cập nhật định mức thành công!");
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
