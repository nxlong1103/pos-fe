// frontend/pages/Dashboard.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../components/Navbar";
import dashboardApi from "../services/dashboardAPI";
import dayjs from "dayjs";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  // =========================
  // Filter state
  // =========================
  const [viewType, setViewType] = useState("day"); // day | month | range
  const [selectedDate, setSelectedDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format("YYYY-MM"));
  const [rangeStart, setRangeStart] = useState(dayjs().subtract(6, "day").format("YYYY-MM-DD"));
  const [rangeEnd, setRangeEnd] = useState(dayjs().format("YYYY-MM-DD"));

  // mode group chart
  const [mode, setMode] = useState("day"); // hour | day | weekday | month

  // =========================
  // Data state
  // =========================
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const [revenueData, setRevenueData] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [cashflowData, setCashflowData] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);

  const [topProducts, setTopProducts] = useState([]);
  const [topType, setTopType] = useState("quantity");
  const [loadingTop, setLoadingTop] = useState(true);

  // =========================
  // Helpers
  // =========================
  const formatMoneyFull = (value) => {
    const v = Number(value || 0);
    return v.toLocaleString("vi-VN");
  };

  const formatMoneyShort = (value) => {
    const v = Number(value || 0);
    if (v >= 1000000000) return `${(v / 1000000000).toFixed(1)} tỉ`;
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)} tr`;
    if (v >= 1000) return `${(v / 1000).toFixed(0)}k`;
    return `${v}`;
  };

  const buildParams = useCallback(() => {
    const params = { viewType, mode };

    if (viewType === "day") {
      params.date = selectedDate;
    } else if (viewType === "month") {
      params.month = selectedMonth;
    } else {
      params.start = rangeStart;
      params.end = rangeEnd;
    }

    return params;
  }, [viewType, mode, selectedDate, selectedMonth, rangeStart, rangeEnd]);

  const filterLabel = useMemo(() => {
    if (viewType === "day") return `Ngày ${dayjs(selectedDate).format("DD/MM/YYYY")}`;
    if (viewType === "month") return `Tháng ${dayjs(`${selectedMonth}-01`).format("MM/YYYY")}`;
    return `Từ ${dayjs(rangeStart).format("DD/MM/YYYY")} → ${dayjs(rangeEnd).format("DD/MM/YYYY")}`;
  }, [viewType, selectedDate, selectedMonth, rangeStart, rangeEnd]);

  const chartTabs = [
    { value: "hour", label: "Theo giờ" },
    { value: "day", label: "Theo ngày" },
    { value: "weekday", label: "Theo thứ" },
    { value: "month", label: "Theo tháng" },
  ];

  // =========================
  // Fetchers
  // =========================
  const fetchOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const params = buildParams();
      const res = await dashboardApi.getOverview(params);

      setOverview(res.data);
      setRevenueData(res.data.revenue_data || []);
      setCustomerData(res.data.customer_chart || []);
      setCashflowData(res.data.cashflow_chart || []);
      setPaymentMethodData(res.data.payment_method_chart || []);
    } catch (err) {
      console.error("Lỗi khi load dashboard:", err);
    } finally {
      setLoadingOverview(false);
    }
  }, [buildParams]);

  const fetchTopProducts = useCallback(async () => {
    setLoadingTop(true);
    try {
      const params = buildParams();
      const res = await dashboardApi.getTopProducts({ ...params, type: topType, limit: 10 });
      setTopProducts(res.data.data || []);
    } catch (err) {
      console.error("Lỗi khi load top sản phẩm:", err);
    } finally {
      setLoadingTop(false);
    }
  }, [buildParams, topType]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchTopProducts();
  }, [fetchTopProducts]);

  // =========================
  // UI small components
  // =========================
  const StatCard = ({ icon, title, value, sub, gradient }) => (
    <div className={`rounded-2xl p-5 shadow-sm border border-white/60 ${gradient}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-2xl">{icon}</div>
        <div className="text-right">
          <div className="text-xs font-semibold tracking-wide text-slate-600">{title}</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{value}</div>
          {sub ? <div className="text-xs text-slate-600 mt-1">{sub}</div> : null}
        </div>
      </div>
    </div>
  );

  if (loadingOverview && !overview) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white flex items-center justify-center">
        <div className="text-slate-600 font-medium">Đang tải Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-white">
      <Navbar user={user} />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* =========================
            Header + Filters
        ========================= */}
        <div className="rounded-2xl p-6 border bg-white/70 backdrop-blur shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Dashboard</h1>
              <p className="text-sm text-slate-600 mt-1">
                Báo cáo: <span className="font-semibold text-slate-800">{filterLabel}</span>
              </p>
            </div>

            {/* Filter Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setViewType("day")}
                className={`px-3 py-2 rounded-xl text-sm font-semibold border transition ${
                  viewType === "day"
                    ? "bg-sky-600 text-white border-sky-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Theo ngày
              </button>
              <button
                onClick={() => setViewType("month")}
                className={`px-3 py-2 rounded-xl text-sm font-semibold border transition ${
                  viewType === "month"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Theo tháng
              </button>
              <button
                onClick={() => setViewType("range")}
                className={`px-3 py-2 rounded-xl text-sm font-semibold border transition ${
                  viewType === "range"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Khoảng thời gian
              </button>
            </div>
          </div>

          {/* Inputs */}
          <div className="mt-4 flex flex-col md:flex-row md:items-end gap-3">
            {viewType === "day" && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-700">Chọn ngày</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                />
              </div>
            )}

            {viewType === "month" && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-700">Chọn tháng</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                />
              </div>
            )}

            {viewType === "range" && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-semibold text-slate-700">Từ</label>
                  <input
                    type="date"
                    value={rangeStart}
                    onChange={(e) => setRangeStart(e.target.value)}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-semibold text-slate-700">Đến</label>
                  <input
                    type="date"
                    value={rangeEnd}
                    onChange={(e) => setRangeEnd(e.target.value)}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>
            )}

            <button
              onClick={() => {
                fetchOverview();
                fetchTopProducts();
              }}
              className="md:ml-auto px-4 py-2 rounded-xl font-semibold text-sm bg-slate-900 text-white hover:bg-slate-800 transition"
            >
              Làm mới báo cáo
            </button>
          </div>
        </div>

        {/* =========================
            KPI Cards
        ========================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="💰"
            title="DOANH THU (THU)"
            value={`${formatMoneyShort(overview?.income)} đ`}
            sub={`${overview?.total_orders || 0} đơn đã thanh toán`}
            gradient="bg-gradient-to-br from-sky-100 to-white"
          />
          <StatCard
            icon="📦"
            title="CHI NHẬP KHO"
            value={`${formatMoneyShort(overview?.import_expense)} đ`}
            sub="Chi theo phiếu nhập (inventory_logs.import)"
            gradient="bg-gradient-to-br from-amber-100 to-white"
          />
          <StatCard
            icon="👷"
            title="CHI LƯƠNG"
            value={`${formatMoneyShort(overview?.staff_cost)} đ`}
            sub="Tổng lương đã duyệt/trả trong khoảng"
            gradient="bg-gradient-to-br from-indigo-100 to-white"
          />
          <StatCard
            icon="📈"
            title="LÃI RÒNG (DÒNG TIỀN)"
            value={`${formatMoneyShort(overview?.net_profit)} đ`}
            sub={`Giá vốn (ước tính): ${formatMoneyShort(overview?.cogs)} đ • Lãi kế toán: ${formatMoneyShort(
              overview?.accounting_net_profit
            )} đ`}
            gradient="bg-gradient-to-br from-emerald-100 to-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="🧾"
            title="ĐƠN ĐANG PHỤC VỤ"
            value={`${overview?.serving_orders?.length || 0}`}
            sub="pending trong khoảng lọc"
            gradient="bg-gradient-to-br from-green-100 to-white"
          />
          <StatCard
            icon="🆕"
            title="THÀNH VIÊN MỚI"
            value={`${overview?.new_members || 0}`}
            sub="customers tạo mới trong khoảng"
            gradient="bg-gradient-to-br from-fuchsia-100 to-white"
          />
          <StatCard
            icon="🛒"
            title="TỔNG KHÁCH MUA (ALL)"
            value={`${overview?.total_buyers_all || 0}`}
            sub={`TV mua unique: ${overview?.member_buyers_unique || 0} • Khách lẻ (lượt): ${
              overview?.guest_buy_orders || 0
            }`}
            gradient="bg-gradient-to-br from-cyan-100 to-white"
          />
          <StatCard
            icon="👥"
            title="TỔNG THÀNH VIÊN (ALL)"
            value={`${overview?.total_members || 0}`}
            sub="tổng bản ghi customers"
            gradient="bg-gradient-to-br from-slate-100 to-white"
          />
        </div>

        {/* =========================
            Revenue chart
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Biểu đồ doanh thu</h2>
              <p className="text-sm text-slate-600">{filterLabel}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {chartTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setMode(tab.value)}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold border transition ${
                    mode === tab.value
                      ? "bg-sky-600 text-white border-sky-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={revenueData} barSize={34} barCategoryGap="25%">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(v) => formatMoneyShort(v)} />
              <Tooltip formatter={(v) => `${formatMoneyFull(v)} đ`} />
              <Bar dataKey="revenue" fill="#0ea5e9" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* =========================
            New customers chart
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Biểu đồ thành viên mới</h2>
              <p className="text-sm text-slate-600">{filterLabel}</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={customerData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip formatter={(v) => `${v} thành viên`} />
              <Line type="monotone" dataKey="customers" stroke="#6366f1" strokeWidth={3} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* =========================
            Cashflow chart (Thu/Chi)
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <div className="mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Thu / Chi theo ngày</h2>
            <p className="text-sm text-slate-600">
              Thu (income), Chi nhập kho (import), Giá vốn (cogs), Lãi gộp (income - cogs)
            </p>
          </div>

          <ResponsiveContainer width="100%" height={380}>
            <LineChart data={cashflowData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(v) => formatMoneyShort(v)} />
              <Tooltip formatter={(v) => `${formatMoneyFull(v)} đ`} />
              <Legend />
              <Line type="monotone" dataKey="income" stroke="#0ea5e9" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="import_expense" stroke="#f59e0b" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="cogs" stroke="#ef4444" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="gross_profit" stroke="#10b981" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* =========================
            Payment method pie
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <div className="mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Cơ cấu phương thức thanh toán</h2>
            <p className="text-sm text-slate-600">{filterLabel}</p>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[480px]">
              <ResponsiveContainer width="100%" height={360}>
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    innerRadius={70}
                    label={(entry) => entry.name}
                  >
                    {paymentMethodData.map((_, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={["#0ea5e9", "#10b981", "#f59e0b", "#6366f1", "#ef4444"][idx % 5]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${formatMoneyFull(v)} đ`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* =========================
            Top Products
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Top sản phẩm bán chạy</h2>
              <p className="text-sm text-slate-600">{filterLabel}</p>
            </div>

            <select
              value={topType}
              onChange={(e) => setTopType(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
            >
              <option value="quantity">Theo số lượng</option>
              <option value="revenue">Theo doanh thu</option>
            </select>
          </div>

          {loadingTop ? (
            <div className="text-slate-600 italic text-center py-10">Đang tải top sản phẩm...</div>
          ) : (
            <ResponsiveContainer width="100%" height={420}>
              <BarChart data={topProducts} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="2 2" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => (topType === "revenue" ? formatMoneyShort(v) : v)}
                />
                <YAxis dataKey="product_name" type="category" width={160} />
                <Tooltip formatter={(v) => (topType === "revenue" ? `${formatMoneyFull(v)} đ` : `${v} ly`)} />
                <Bar
                  dataKey="total_value"
                  fill={topType === "revenue" ? "#f59e0b" : "#0ea5e9"}
                  radius={[0, 12, 12, 0]}
                  barSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* =========================
            Serving Orders mini table
        ========================= */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border">
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">Đơn đang phục vụ</h2>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-600 border-b">
                  <th className="py-2 pr-4">Mã</th>
                  <th className="py-2 pr-4">Bàn</th>
                  <th className="py-2 pr-4">Tổng</th>
                  <th className="py-2 pr-4">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {(overview?.serving_orders || []).slice(0, 10).map((o) => (
                  <tr key={o.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-4 font-semibold text-slate-900">#{o.id}</td>
                    <td className="py-2 pr-4 text-slate-700">{o.table_name || "—"}</td>
                    <td className="py-2 pr-4 text-slate-700">{formatMoneyFull(o.total)} đ</td>
                    <td className="py-2 pr-4 text-slate-600">{dayjs(o.created_at).format("DD/MM HH:mm")}</td>
                  </tr>
                ))}
                {(!overview?.serving_orders || overview.serving_orders.length === 0) && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500 italic">
                      Không có đơn pending trong khoảng lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-3">* Hiển thị tối đa 10 đơn gần nhất (để dashboard nhẹ).</p>
        </div>
      </div>
    </div>
  );
}
