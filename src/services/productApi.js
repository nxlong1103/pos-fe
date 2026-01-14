import axiosClient from "../api/axiosClient";

const productApi = {
  // 🟢 CRUD sản phẩm
  getAll: (params) => axiosClient.get("/admin/products", { params }),
  add: (data) =>
    axiosClient.post("/admin/products", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, data) =>
    axiosClient.put(`/admin/products/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id) => axiosClient.delete(`/admin/products/${id}`),

  // 🟣 Quản lý size
  getSizes: () => axiosClient.get("/admin/products/sizes"),
  addSize: (data) => axiosClient.post("/admin/products/sizes", data),
  updateSize: (id, data) => axiosClient.put(`/admin/products/sizes/${id}`, data),
  deleteSize: (id) => axiosClient.delete(`/admin/products/sizes/${id}`),

  // 🧾 Xuất Excel
  exportExcel: () =>
    window.open("https://ms365.io.vn/api/admin/products/export/excel", "_blank"),
};

export default productApi;
