import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  /* =====================================================
     🔄 Load user từ localStorage mỗi lần app chạy lại
  ===================================================== */
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        // đảm bảo permissions là mảng uppercase
        const perms = (parsed.permissions || []).map((p) =>
          (p || "").toString().toUpperCase()
        );
        setCurrentUser({ ...parsed, permissions: perms });
      }

      if (savedToken) {
        axiosClient.defaults.headers.Authorization = `Bearer ${savedToken}`;
      }
    } catch (err) {
      console.error("Load user from localStorage error:", err);
    }
  }, []);

  // Reset dropdown khi đổi route
  useEffect(() => {
    setActiveMenu(null);
    setMobileMenuOpen(false);
    setShowAccount(false);
  }, [location]);

  // Ẩn dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".dropdown-menu")) {
        setShowAccount(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  /* =====================================================
     QUYỀN CỦA USER
  ===================================================== */
// sau khi set currentUser xong, thêm biến:
const userPermissions = (currentUser?.permissions || []).map((p) =>
  (p || "").toString().toUpperCase()
);

// ⭐ THÊM DÒNG NÀY:
const isAdmin = currentUser?.role_id === 1;

// rồi sửa hàm hasAnyPermission:
const hasAnyPermission = (requiredPerms = []) => {
  if (isAdmin) return true;          // ⭐ Admin: luôn có quyền
  if (!requiredPerms.length) return true;
  return requiredPerms.some((req) =>
    userPermissions.includes(req.toUpperCase())
  );
};

// và hàm canAccessItem dùng hasAnyPermission rồi, không cần đổi gì nữa


  /* =====================================================
     MENU + ROUTE
  ===================================================== */
  const menus = {
    "Hàng hóa": ["Danh mục", "Sản phẩm", "Topping", "Combo", "Kho nguyên liệu"],
    "Nhân viên": [
      "Danh sách nhân viên",
      "Bảng chấm công",
      "Bảng lương",
      "Thiết lập lương cơ bản",
      "Quản lý ca làm",
    ],
    "Giao dịch": ["Đơn hàng", "Thiết lập thanh toán"],
    "Khách hàng": ["Danh sách khách hàng", "Thiết lập tích điểm"],
    "Hệ thống": ["Phân quyền", "Lịch sử hệ thống", "Thiết lập quán"],
    "Bàn": ["Quản lý bàn"],
  };

  const getLink = (menu, item) => {
    const map = {
      "Tổng quan": "/dashboard",
      "Danh mục": "/categories",
      "Sản phẩm": "/products",
      "Topping": "/toppings",
      "Combo": "/combos",
      "Kho nguyên liệu": "/inventory",
      "Danh sách nhân viên": "/employees",
      "Bảng chấm công": "/attendance",
      "Bảng lương": "/salary",
      "Thiết lập lương cơ bản": "/salary-base-settings",
      "Quản lý ca làm": "/shifts",
      "Phân quyền": "/permissions",
      "Đơn hàng": "/orders",
      "Thiết lập thanh toán": "/payment-methods",
      "Danh sách khách hàng": "/customers",
      "Thiết lập tích điểm": "/loyalty-settings",
      "Lịch sử hệ thống": "/history-log",
      "Quản lý bàn": "/tables",
      "Thiết lập quán": "/settings/store",
    };
    return map[item] || map[menu] || "#";
  };

  /* =====================================================
     QUYỀN CẦN THIẾT CHO TỪNG MENU ITEM
  ===================================================== */
  const menuPermissionsMap = {
    // Top-level
    TổngQuan: ["VIEW_DASHBOARD"],

    // Hàng hóa
    "Danh mục": ["MANAGE_CATEGORIES"],
    "Sản phẩm": ["MANAGE_PRODUCTS"],
    Topping: ["MANAGE_TOPPINGS"],
    Combo: ["MANAGE_COMBOS"],
    "Kho nguyên liệu": ["MANAGE_INVENTORY"],

    // Nhân viên
    "Danh sách nhân viên": ["MANAGE_USERS", "MANAGE_ROLES"],
    "Bảng chấm công": ["VIEW_ATTENDANCE"],
    "Bảng lương": ["VIEW_SALARY"],
    "Thiết lập lương cơ bản": ["MANAGE_SALARY_BASE"],
    "Quản lý ca làm": ["MANAGE_SHIFTS"],

    // Giao dịch
    "Đơn hàng": ["VIEW_ORDERS"],
    "Thiết lập thanh toán": ["MANAGE_PAYMENT_METHODS"],

    // Khách hàng
    "Danh sách khách hàng": ["VIEW_CUSTOMERS", "MANAGE_CUSTOMERS"],
    "Thiết lập tích điểm": ["MANAGE_LOYALTY"],

    // Hệ thống
    "Phân quyền": ["MANAGE_ROLES"],
    "Lịch sử hệ thống": ["VIEW_HISTORY_LOG"],
    "Thiết lập quán": ["MANAGE_SYSTEM_SETTINGS"],

    // Bàn
    "Quản lý bàn": ["MANAGE_SYSTEM_SETTINGS"],
  };

  const canAccessItem = (label) => {
    const required = menuPermissionsMap[label] || [];
    return hasAnyPermission(required);
  };

  const handleProtectedNavigate = (path, label, e) => {
    const allowed = canAccessItem(label);
    if (!allowed) {
      e.preventDefault();
      alert("Bạn không có quyền truy cập chức năng này");
      return;
    }
    navigate(path);
  };

  const handleMenuClick = (menu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  /* =====================================================
     RENDER
  ===================================================== */
  return (
    <>
      <nav className="fixed top-0 left-0 w-full bg-slate-700 text-white z-50 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          {/* Logo */}
          <div
            onClick={(e) => handleProtectedNavigate("/dashboard", "TổngQuan", e)}
            className="flex-shrink-0 font-bold text-lg cursor-pointer hover:text-blue-300"
          >
            POS CF
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex gap-4 items-center">
            {/* Tổng quan */}
            <Link
              to="/dashboard"
              onClick={(e) => {
                if (!canAccessItem("TổngQuan")) {
                  e.preventDefault();
                  alert("Bạn không có quyền truy cập chức năng này");
                }
              }}
              className={`px-3 py-2 rounded transition-all duration-150 ${
                location.pathname === "/dashboard"
                  ? "bg-slate-600"
                  : "hover:bg-slate-600"
              } ${!canAccessItem("TổngQuan") ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              Tổng quan
            </Link>

            {/* Các menu có submenu */}
            {["Hàng hóa", "Giao dịch", "Khách hàng", "Nhân viên", "Bàn", "Hệ thống"].map(
              (menu) => (
                <div key={menu} className="relative">
                  <button
                    onClick={() => handleMenuClick(menu)}
                    className={`px-3 py-2 rounded transition-all duration-150 ${
                      activeMenu === menu
                        ? "bg-slate-600"
                        : "hover:bg-slate-600"
                    }`}
                  >
                    {menu}
                  </button>
                  {menus[menu] && activeMenu === menu && (
                    <div className="absolute left-0 top-full mt-1 bg-slate-900 rounded shadow-lg min-w-[220px] py-1">
                      {menus[menu].map((item, idx) => {
                        const path = getLink(menu, item);
                        const allowed = canAccessItem(item);

                        if (!allowed) {
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                alert("Bạn không có quyền truy cập chức năng này");
                              }}
                              className="w-full text-left block px-4 py-2 text-gray-400 cursor-not-allowed opacity-60"
                            >
                              {item}
                            </button>
                          );
                        }

                        return (
                          <Link
                            key={idx}
                            to={path}
                            className="block px-4 py-2 text-gray-200 hover:bg-slate-700 hover:text-white"
                          >
                            {item}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-2xl"
            >
              ☰
            </button>
          </div>

          {/* Góc phải (desktop) */}
          <div className="hidden md:flex items-center gap-4">
            <div className="relative dropdown-menu">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAccount(!showAccount);
                }}
                className="flex items-center gap-1 border border-gray-400 px-2 py-1 rounded hover:text-blue-300"
              >
                👤 {currentUser?.phone || "Tài khoản"}
              </button>
              {showAccount && (
                <div className="absolute right-0 mt-2 bg-white text-black rounded shadow-lg w-56 z-50">
                  <div className="px-4 py-2 border-b text-sm">
                    Xin chào, <strong>{currentUser?.name || "User"}</strong>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.clear();
                      axiosClient.defaults.headers.Authorization = "";
                      navigate("/login");
                    }}
                    className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 text-sm"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-800 text-white">
            {/* Tổng quan */}
            <button
              onClick={(e) => {
                if (!canAccessItem("TổngQuan")) {
                  e.preventDefault();
                  alert("Bạn không có quyền truy cập chức năng này");
                  return;
                }
                setMobileMenuOpen(false);
                navigate("/dashboard");
              }}
              className={`block w-full text-left px-4 py-2 hover:bg-slate-700 ${
                !canAccessItem("TổngQuan") ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              Tổng quan
            </button>

            {Object.keys(menus).map((menu) => (
              <div key={menu} className="border-b border-slate-700">
                <button
                  onClick={() =>
                    setActiveMenu((prev) => (prev === menu ? null : menu))
                  }
                  className="w-full text-left px-4 py-2 hover:bg-slate-700"
                >
                  {menu}
                </button>
                {menus[menu] && activeMenu === menu && (
                  <div className="pl-2 bg-slate-900">
                    {menus[menu].map((item, idx) => {
                      const path = getLink(menu, item);
                      const allowed = canAccessItem(item);

                      if (!allowed) {
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("Bạn không có quyền truy cập chức năng này");
                            }}
                            className="block w-full text-left px-4 py-2 text-gray-400 opacity-60 cursor-not-allowed"
                          >
                            {item}
                          </button>
                        );
                      }

                      return (
                        <Link
                          key={idx}
                          to={path}
                          className="block px-4 py-2 hover:bg-slate-700"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {item}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {/* Tài khoản + đăng xuất */}
            <div className="border-t border-slate-700 mt-2">
              <div className="px-4 py-2 text-sm text-gray-300">
                👤 {currentUser?.name || currentUser?.phone || "Tài khoản"}
              </div>
              <button
                onClick={() => {
                  localStorage.clear();
                  axiosClient.defaults.headers.Authorization = "";
                  setMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="block w-full text-left px-4 py-2 text-red-400 hover:bg-red-600 text-sm"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
