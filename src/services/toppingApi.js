// ✅ src/services/toppingApi.js
import axiosClient from "../api/axiosClient";

const API_URL = "/admin/toppings";

const toppingApi = {
  getAll: () => axiosClient.get(API_URL),

  // ⚙️ Thêm topping (có ảnh)
  add: (formData) =>
    axiosClient.post(API_URL, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // ⚙️ Cập nhật topping (có ảnh)
  update: (id, formData) =>
    axiosClient.put(`${API_URL}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  delete: (id) => axiosClient.delete(`${API_URL}/${id}`),
};

export default toppingApi;
