import axiosClient from "../api/axiosClient";

const salaryApi = {
  getAll: (params) => axiosClient.get("/admin/salary", { params }),
  createBatch: (data) => axiosClient.post("/admin/salary/create", data),
  update: (id, data) => axiosClient.put(`/admin/salary/${id}`, data),
  approve: (id, data) => axiosClient.put(`/admin/salary/${id}/approve`, data),
  exportExcel: (month) =>
    axiosClient.get(`/admin/salary/export?month=${month}`, {
      responseType: "blob",
    }),
  getHistory: () => axiosClient.get("/admin/salary/history"),
};

export default salaryApi;
