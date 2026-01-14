// src/services/employeeApi.js
import axiosClient from "../api/axiosClient";

const employeeApi = {
  getAll: () => axiosClient.get("/admin/users"),
  getById: (id) => axiosClient.get(`/admin/users/${id}`),
  add: (data) => axiosClient.post("/admin/users", data),
  update: (id, data) => axiosClient.put(`/admin/users/${id}`, data),
  changePassword: (id, data) =>
    axiosClient.put(`/admin/users/${id}/password`, data),
  delete: (id) => axiosClient.delete(`/admin/users/${id}`),
  getAllEmployees: () => axiosClient.get("/admin/users/employees/list"),
  // 🔹 Lấy danh sách chức vụ (roles)
  getRoles: () => axiosClient.get("/admin/users/roles/all"),

};

export default employeeApi;
