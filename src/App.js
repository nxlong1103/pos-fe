import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import "leaflet/dist/leaflet.css";

import CategoryList from "./pages/products/CategoryList.jsx";
import ProductList from "./pages/products/ProductList";
import ToppingList from "./pages/products/ToppingList";
import ComboList from "./pages/products/ComboList";
import InventoryPage from "./pages/InventoryPage";
import OrderList from "./pages/orders/OrderList";
import EmployeePage from "./pages/employees/EmployeePage.jsx";
import SalaryPage from "./pages/salary/SalaryPage.jsx";
import PermissionPage from "./pages/PermissionPage.jsx";
import HistoryLogPage from "./pages/HistoryLogPage.jsx";
import PaymentMethodPage from "./pages/PaymentMethodPage.jsx";
import SalaryBasePage from "./pages/SalaryBasePage.jsx";
import ShiftPage from "./pages/ShiftPage.jsx";
import CustomerPage from "./pages/CustomerPage.jsx";
import LoyaltySettingPage from "./pages/LoyaltySettingPage.jsx";
import AttendancePage from "./pages/attendance/AttendancePage";
import TableList from "./pages/tables/TableList";
import StoreSettings from "./pages/settings/StoreSettings.jsx";
function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

// ✅ Bọc Navbar trong component Layout để luôn render lại theo route
function Layout({ children, user }) {
  const location = useLocation();
  const hideNavbar = location.pathname === "/login"; // chỉ ẩn ở trang login

  return (
    <>
      {!hideNavbar && <Navbar user={user} />}
      {/* pt-16 = 64px (chiều cao của navbar) để tránh bị che nội dung */}
      <main className={hideNavbar ? "" : "pt-16"}>{children}</main>
    </>
  );
}

export default function App() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <Router>
      <Layout user={user}>
        <Routes>
          {/* Login */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/toppings" element={<ToppingList />} />
          <Route path="/combos" element={<ComboList />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/employees" element={<EmployeePage />} />
          <Route path="/salary" element={<SalaryPage />} />
          <Route path="/permissions" element={<PermissionPage />} />
          <Route path="/history-log" element={<HistoryLogPage />} />
          <Route path="/payment-methods" element={<PaymentMethodPage />} />
          <Route path="/salary-base-settings" element={<SalaryBasePage />} />
          <Route path="/shifts" element={<ShiftPage />} />
          <Route path="/customers" element={<CustomerPage />} />
          <Route path="/loyalty-settings" element={<LoyaltySettingPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/tables" element={<TableList />} /> 
          <Route path="/settings/store" element={<StoreSettings />} />

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Hàng hóa */}
          <Route
            path="/categories"
            element={
              <PrivateRoute>
                <CategoryList />
              </PrivateRoute>
            }
          />
          {/* Sau này thêm các trang khác */}
        </Routes>
      </Layout>
    </Router>
  );
}
