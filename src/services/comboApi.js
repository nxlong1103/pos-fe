import axiosClient from "../api/axiosClient";

const comboApi = {
  getAll: () => axiosClient.get("/admin/combos"),
  add: (formData) =>
    axiosClient.post("/admin/combos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    axiosClient.put(`/admin/combos/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id) => axiosClient.delete(`/admin/combos/${id}`),
};

export default comboApi;
