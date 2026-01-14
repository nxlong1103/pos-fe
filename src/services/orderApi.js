// src/services/orderApi.js
import axiosClient from "../api/axiosClient";

const orderApi = {
  getAll: (params) => axiosClient.get("/admin/orders", { params }),
  getById: (id) => axiosClient.get(`/admin/orders/${id}`),
  delete: (id) => axiosClient.delete(`/admin/orders/${id}`),
  exportExcel: (params) =>
    axiosClient.get("/admin/orders/export/excel", {
      params,
      responseType: "blob",
    }),
};

export default orderApi;
