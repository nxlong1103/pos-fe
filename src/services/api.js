import axios from "axios";

/* ================================
   🔗 BASE URL API
   Đổi sang domain của em nếu cần
================================= */
export const baseUrl = "https://ms365.io.vn"; 
// export const baseUrl = "https://ms365.io.vn";  // nếu deploy

/* ================================
   🔑 Lấy token từ localStorage
================================= */
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/* ================================
   📦 TẤT CẢ HÀM GỌI API
================================= */
export const api = {
  /* =============================
        🔐 PERMISSION (USER)
  ============================== */
  // Lấy tất cả permissions
  getAllPermissions: async () =>
    (
      await axios.get(`${baseUrl}/api/admin/permissions`, {
        headers: getAuthHeader(),
      })
    ).data,

  // Lấy quyền của 1 user
  getUserPermissions: async (userId) =>
    (
      await axios.get(`${baseUrl}/api/admin/permissions/user`, {
        params: { user_id: userId },
        headers: getAuthHeader(),
      })
    ).data,

  // Cập nhật quyền cho user
  updateUserPermissions: async (data) =>
    (
      await axios.put(`${baseUrl}/api/admin/permissions/update-user`, data, {
        headers: getAuthHeader(),
      })
    ).data,

  /* =============================
        👥 USERS
  ============================== */
  getAllUsers: async () =>
    (
      await axios.get(`${baseUrl}/api/admin/users`, {
        headers: getAuthHeader(),
      })
    ).data,

  getUserById: async (id) =>
    (
      await axios.get(`${baseUrl}/api/admin/users/${id}`, {
        headers: getAuthHeader(),
      })
    ).data,
};
