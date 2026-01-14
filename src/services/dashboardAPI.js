// frontend/services/dashboardAPI.js
import axiosClient from "../api/axiosClient";

const dashboardApi = {
  // Tổng quan + charts + thu/chi
  getOverview: (params) => axiosClient.get("/admin/dashboard/overview", { params }),

  // Top sản phẩm (đồng bộ filter)
  getTopProducts: (params) => axiosClient.get("/admin/dashboard/top-products", { params }),
};

export default dashboardApi;
