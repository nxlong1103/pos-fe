import axiosClient from "../api/axiosClient";

const categoryApi = {
  getAll: () => axiosClient.get("/admin/categories"),
  getProductsByCategory: (id) => axiosClient.get(`/admin/categories/${id}/products`),
  add: (data) => axiosClient.post("/admin/categories", data),
  update: (id, data) => axiosClient.put(`/admin/categories/${id}`, data),
  delete: (id) => axiosClient.delete(`/admin/categories/${id}`),
  filter: (params) => axiosClient.get("/admin/categories/filter/search", { params }),
  exportExcel: () => axiosClient.get("/admin/categories/export/excel"),
};

export default categoryApi;
