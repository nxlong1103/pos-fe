import axiosClient from "../api/axiosClient";

const materialApi = {
  // 🧾 Lấy danh sách nguyên liệu
  getAll: () => axiosClient.get("/admin/inventory"),
};

export default materialApi;
