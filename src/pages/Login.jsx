import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate(); // hiện giờ không dùng cũng được, giữ lại không sao

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post("/admin/auth/login", { phone, password });

      const token = res.data.token;
      const user = res.data.user || {};

      // 🔁 Chuẩn hóa danh sách quyền (uppercase để trùng backend)
      const userPermissions = (user.permissions || []).map((p) =>
        (p || "").toString().toUpperCase()
      );

      const userSaved = {
        ...user,
        permissions: userPermissions,
      };

      // 💾 Lưu token + user
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userSaved));

      // Gắn header Authorization cho axiosClient
      axiosClient.defaults.headers.Authorization = `Bearer ${token}`;

      setError("");

      // 🔄 Reload hẳn app để Navbar & các page dùng user mới
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.response?.data?.message || "Đăng nhập thất bại");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <div className="bg-gray-800 p-6 sm:p-8 md:p-10 rounded-xl shadow-xl w-full max-w-sm">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6 text-blue-400">
          Quản lý quán cà phê
        </h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block mb-1 text-sm sm:text-base">Số điện thoại</label>
            <input
              type="text"
              className="w-full p-2 sm:p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="block mb-1 text-sm sm:text-base">Mật khẩu</label>
            <input
              type="password"
              className="w-full p-2 sm:p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-red-400 text-sm sm:text-base">{error}</p>}

          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 sm:py-3 rounded transition"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
}
