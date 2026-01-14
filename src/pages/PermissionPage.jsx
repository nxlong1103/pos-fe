// src/pages/admin/PermissionPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

const API_URL = "https://ms365.io.vn/api/admin";

export default function PermissionPage() {
  const [mode, setMode] = useState("user"); // 'user' | 'role'
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [groupedPermissions, setGroupedPermissions] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState(null);

  const [selectedPermIds, setSelectedPermIds] = useState([]);
  const [currentRolePermIds, setCurrentRolePermIds] = useState([]); // quyền mà ROLE của user có
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const getToken = () => `Bearer ${localStorage.getItem("token")}`;

  /* ================================
     Lấy danh sách user
  ================================= */
  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: getToken() },
      });
      setUsers(res.data || []);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 403) {
        setMessage("❌ Bạn không có quyền xem danh sách tài khoản");
      } else {
        setMessage("❌ Không thể tải danh sách user");
      }
    }
  }, []);

  /* ================================
     Lấy danh sách roles
  ================================= */
  const fetchRoles = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/permissions/roles`, {
        headers: { Authorization: getToken() },
      });

      if (res.data.success) {
        setRoles(res.data.roles || []);
      }
    } catch (error) {
      console.error(error);
      if (error.response?.status === 403) {
        setMessage("❌ Bạn không có quyền xem danh sách role");
      } else {
        setMessage("❌ Không thể tải danh sách role");
      }
    }
  }, []);

  /* ================================
     Lấy tất cả quyền (group theo module)
  ================================= */
  const fetchAllPermissions = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/permissions`, {
        headers: { Authorization: getToken() },
      });

      if (res.data.success) {
        setGroupedPermissions(res.data.grouped || {});
      }
    } catch (error) {
      console.error(error);
      if (error.response?.status === 403) {
        setMessage("❌ Bạn không có quyền truy cập trang phân quyền");
      } else {
        setMessage("❌ Không thể tải danh sách quyền");
      }
    }
  }, []);

  /* ================================
     Lấy quyền user đã chọn (theo ROLE)
     - role_permissions: quyền role có
     - blocked_permission_ids: quyền bị cắt riêng
     - selectedPermIds = role_permissions - blocked
  ================================= */
  const fetchUserPermissions = useCallback(async (id) => {
    if (!id) return;
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/permissions/user?user_id=${id}`,
        {
          headers: { Authorization: getToken() },
        }
      );

      if (res.data.success) {
        const rolePermIds =
          (res.data.role_permissions || []).map((p) => p.id) || [];
        const blocked = res.data.blocked_permission_ids || [];

        // quyền thực tế được phép (để hiển thị checkbox)
        const allowedIds = rolePermIds.filter(
          (pid) => !blocked.includes(pid)
        );

        setCurrentRolePermIds(rolePermIds);
        setSelectedPermIds(allowedIds);
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Không thể lấy quyền người dùng");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ================================
     Lấy quyền role đã chọn
  ================================= */
  const fetchRolePermissions = useCallback(async (id) => {
    if (!id) return;
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/permissions/role?role_id=${id}`,
        {
          headers: { Authorization: getToken() },
        }
      );

      if (res.data.success) {
        const ids = res.data.permissions.map((p) => p.id);
        setSelectedPermIds(ids);
        setCurrentRolePermIds([]); // không cần hạn chế khi đang phân theo ROLE
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Không thể lấy quyền role");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ================================
     Lưu quyền (tùy mode: user / role)
     - USER: permission_ids gửi lên = DANH SÁCH QUYỀN ĐƯỢC PHÉP
       (backend sẽ tự suy ra blacklist = role - allowed)
  ================================= */
  const savePermissions = async () => {
    try {
      setLoading(true);

      if (mode === "user") {
        if (!selectedUserId) return;
        const res = await axios.put(
          `${API_URL}/permissions/update-user`,
          {
            user_id: selectedUserId,
            permission_ids: selectedPermIds,
          },
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Cập nhật quyền USER thành công!");
        }
      } else {
        if (!selectedRoleId) return;
        const res = await axios.put(
          `${API_URL}/permissions/update-role`,
          {
            role_id: selectedRoleId,
            permission_ids: selectedPermIds,
          },
          { headers: { Authorization: getToken() } }
        );

        if (res.data.success) {
          setMessage("✅ Cập nhật quyền ROLE thành công!");
        }
      }
    } catch (error) {
      console.error(error);
      if (error.response?.status === 403) {
        setMessage("❌ Bạn không có quyền cập nhật phân quyền");
      } else {
        setMessage("❌ Lỗi khi cập nhật quyền");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================================
     Toggle permission (chỉ dùng khi không bị disable)
  ================================= */
  const togglePerm = (permId) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId]
    );
  };

  /* ================================
     Khi chọn user
  ================================= */
  const handleUserSelect = (id) => {
    setMode("user");
    setSelectedUserId(id);
    setSelectedRoleId(null);
    fetchUserPermissions(id);
  };

  /* ================================
     Khi chọn role
  ================================= */
  const handleRoleSelect = (id) => {
    setMode("role");
    setSelectedRoleId(id);
    setSelectedUserId(null);
    fetchRolePermissions(id);
  };

  /* ================================
     INIT
  ================================= */
  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchAllPermissions();
  }, [fetchUsers, fetchRoles, fetchAllPermissions]);

  const currentTargetLabel =
    mode === "user"
      ? selectedUserId
        ? `User #${selectedUserId}`
        : "Chưa chọn user"
      : selectedRoleId
      ? `Role #${selectedRoleId}`
      : "Chưa chọn role";

  const nothingSelected =
    (mode === "user" && !selectedUserId) ||
    (mode === "role" && !selectedRoleId);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        🔐 Phân quyền (Theo Role & Theo User)
      </h1>

      {message && (
        <div
          className={`p-3 mb-4 rounded ${
            message.includes("❌")
              ? "bg-red-100 text-red-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* =========== SIDEBAR =========== */}
        <div className="bg-white shadow border rounded p-4">
          {/* Switch mode hiển thị */}
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setMode("user")}
              className={`flex-1 px-2 py-1 rounded text-sm ${
                mode === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              👤 Theo tài khoản
            </button>
            <button
              type="button"
              onClick={() => setMode("role")}
              className={`flex-1 px-2 py-1 rounded text-sm ${
                mode === "role"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              🛡 Theo role
            </button>
          </div>

          <h2 className="font-semibold mb-3">
            {mode === "user" ? "👥 Danh sách tài khoản" : "🛡 Danh sách vai trò"}
          </h2>

          {mode === "user"
            ? users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleUserSelect(u.id)}
                  className={`block w-full text-left px-3 py-2 rounded mb-1 ${
                    selectedUserId === u.id
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {u.name}
                  <div className="text-xs text-gray-600">{u.phone}</div>
                </button>
              ))
            : roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSelect(r.id)}
                  className={`block w-full text-left px-3 py-2 rounded mb-1 ${
                    selectedRoleId === r.id
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {r.name}
                </button>
              ))}
        </div>

        {/* =========== PERMISSION LIST =========== */}
        <div className="lg:col-span-2 bg-white shadow border rounded p-6">
          {nothingSelected ? (
            <div className="text-gray-500 text-center py-10">
              👈 Chọn {mode === "user" ? "tài khoản" : "role"} để phân quyền
            </div>
          ) : loading ? (
            <div className="text-center py-10 text-gray-600">
              ⏳ Đang tải...
            </div>
          ) : (
            <>
              <div className="flex justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Danh sách quyền</h2>
                  <div className="text-sm text-gray-500">
                    Đang phân cho: {currentTargetLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={savePermissions}
                  disabled={loading}
                  className={`px-4 py-2 rounded text-white ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {loading ? "Đang lưu..." : "💾 Lưu thay đổi"}
                </button>
              </div>

              {Object.entries(groupedPermissions).map(([module, perms]) => (
                <div key={module} className="border p-4 mb-4 rounded">
                  <h3 className="font-semibold mb-3">📦 {module}</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {perms.map((p) => {
                      const isDisabled =
                        mode === "user" &&
                        currentRolePermIds.length > 0 &&
                        !currentRolePermIds.includes(p.id);

                      return (
                        <label
                          key={p.id}
                          className={`flex items-start gap-2 cursor-pointer ${
                            isDisabled ? "opacity-60 cursor-not-allowed" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedPermIds.includes(p.id)}
                            onChange={() =>
                              !isDisabled && togglePerm(p.id)
                            }
                            disabled={isDisabled}
                            className="mt-1"
                          />

                          <div>
                            <div className="font-medium">{p.name}</div>
                            <div className="text-gray-500 text-sm">
                              {p.description}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
