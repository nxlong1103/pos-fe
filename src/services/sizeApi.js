import axiosClient from "../api/axiosClient";

const sizeApi = {
  getAll: () => axiosClient.get("/admin/sizes"),
};

export default sizeApi;
