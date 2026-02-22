import React, { useState, useEffect } from "react";
import "../styles/dataVisual.css";
import "../styles/Dashboard.css";
import Sidebar from "./Sidebar";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut, PolarArea } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartColors = ["#00d4ff", "#7c3aed", "#00e676", "#ffab00", "#ff4757", "#36a2eb", "#ff6b81", "#2ed573"];
const chartDefaults = {
  color: "#8892a4",
  borderColor: "rgba(255,255,255,0.04)",
};
const tooltipStyle = {
  backgroundColor: "#0f1420",
  borderColor: "rgba(0,212,255,0.15)",
  borderWidth: 1,
  titleColor: "#e8ecf4",
  bodyColor: "#8892a4",
  padding: 12,
  cornerRadius: 8,
};

const DataVisualPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/analytics");
        setAnalytics(res.data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="main-content">
          <div className="dv-loading">Loading analytics...</div>
        </main>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="main-content">
          <div className="dv-loading">Failed to load data.</div>
        </main>
      </div>
    );
  }

  // 1. Revenue Trend (Line)
  const revenueTrendData = {
    labels: analytics.monthlyRevenue.map((m) => {
      const [y, mo] = m.month.split("-");
      return new Date(y, mo - 1).toLocaleString("default", { month: "short", year: "2-digit" });
    }),
    datasets: [
      {
        label: "Revenue (₹)",
        data: analytics.monthlyRevenue.map((m) => m.revenue),
        borderColor: "#00d4ff",
        backgroundColor: "rgba(0, 212, 255, 0.06)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#00d4ff",
        pointBorderColor: "#06080d",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  // 2. Top Selling Items (Horizontal Bar)
  const topItemsData = {
    labels: analytics.topItems.map((i) => i.item_name),
    datasets: [
      {
        label: "Units Sold",
        data: analytics.topItems.map((i) => i.total_qty),
        backgroundColor: chartColors.map((c) => c + "33"),
        borderColor: chartColors,
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  // 3. Revenue by Product (Doughnut)
  const revByProductData = {
    labels: analytics.revenueByItem.map((i) => i.item_name),
    datasets: [
      {
        data: analytics.revenueByItem.map((i) => i.revenue),
        backgroundColor: chartColors,
        borderColor: "#06080d",
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  // 4. Inventory Levels (Bar)
  const inventoryData = {
    labels: analytics.inventory.map((i) => i.name),
    datasets: [
      {
        label: "Stock Quantity",
        data: analytics.inventory.map((i) => i.quantity),
        backgroundColor: analytics.inventory.map((i) =>
          i.quantity < 10 ? "rgba(255, 71, 87, 0.5)" : "rgba(0, 212, 255, 0.25)"
        ),
        borderColor: analytics.inventory.map((i) =>
          i.quantity < 10 ? "#ff4757" : "#00d4ff"
        ),
        borderWidth: 1.5,
        borderRadius: 4,
      },
    ],
  };

  // 5. Stock Value (Polar Area)
  const stockValueData = {
    labels: analytics.inventory.slice(0, 8).map((i) => i.name),
    datasets: [
      {
        data: analytics.inventory.slice(0, 8).map((i) => i.stock_value),
        backgroundColor: chartColors.map((c) => c + "44"),
        borderColor: chartColors,
        borderWidth: 1.5,
      },
    ],
  };

  // 6. Monthly Transaction Count (Bar)
  const txnCountData = {
    labels: analytics.monthlyRevenue.map((m) => {
      const [y, mo] = m.month.split("-");
      return new Date(y, mo - 1).toLocaleString("default", { month: "short" });
    }),
    datasets: [
      {
        label: "Transactions",
        data: analytics.monthlyRevenue.map((m) => m.transaction_count),
        backgroundColor: "rgba(124, 58, 237, 0.3)",
        borderColor: "#7c3aed",
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: chartDefaults.color, usePointStyle: true } },
      tooltip: tooltipStyle,
    },
    scales: {
      x: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
      y: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    plugins: {
      legend: { display: false },
      tooltip: tooltipStyle,
    },
    scales: {
      x: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
      y: { grid: { display: false }, ticks: { color: chartDefaults.color } },
    },
  };

  const vertBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: chartDefaults.color, usePointStyle: true } },
      tooltip: tooltipStyle,
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: chartDefaults.color, maxRotation: 45 } },
      y: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "60%",
    plugins: {
      legend: { position: "right", labels: { color: chartDefaults.color, usePointStyle: true, padding: 12, font: { size: 11 } } },
      tooltip: tooltipStyle,
    },
  };

  const polarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { color: chartDefaults.color, usePointStyle: true, padding: 10, font: { size: 10 } } },
      tooltip: tooltipStyle,
    },
    scales: {
      r: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color, backdropColor: "transparent" } },
    },
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <div className="dv-page">
          <h1 className="dv-title">Data Visualization</h1>
          <p className="dv-subtitle">Comprehensive business analytics from your real-time data</p>

          {/* Summary Stats */}
          <div className="dv-stats">
            <div className="dv-stat">
              <span className="dv-stat-value">₹{Number(analytics.summary.totalRevenue).toLocaleString()}</span>
              <span className="dv-stat-label">Total Revenue</span>
            </div>
            <div className="dv-stat">
              <span className="dv-stat-value">{analytics.summary.totalTransactions}</span>
              <span className="dv-stat-label">Transactions</span>
            </div>
            <div className="dv-stat">
              <span className="dv-stat-value">{analytics.summary.totalItems}</span>
              <span className="dv-stat-label">Products</span>
            </div>
            <div className="dv-stat">
              <span className="dv-stat-value dv-stat-value--alert">{analytics.summary.lowStockCount}</span>
              <span className="dv-stat-label">Low Stock</span>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="dv-grid">
            <div className="dv-card dv-card--span2">
              <h3>Revenue Trend</h3>
              <div className="dv-chart-body dv-chart-body--tall">
                <Line data={revenueTrendData} options={lineOptions} />
              </div>
            </div>

            <div className="dv-card">
              <h3>Revenue by Product</h3>
              <div className="dv-chart-body">
                <Doughnut data={revByProductData} options={doughnutOptions} />
              </div>
            </div>

            <div className="dv-card">
              <h3>Top Selling Items</h3>
              <div className="dv-chart-body">
                <Bar data={topItemsData} options={barOptions} />
              </div>
            </div>

            <div className="dv-card">
              <h3>Monthly Transactions</h3>
              <div className="dv-chart-body">
                <Bar data={txnCountData} options={vertBarOptions} />
              </div>
            </div>

            <div className="dv-card dv-card--span2">
              <h3>Inventory Levels</h3>
              <p className="dv-card-sub">Items below 10 units are highlighted in red</p>
              <div className="dv-chart-body dv-chart-body--tall">
                <Bar data={inventoryData} options={vertBarOptions} />
              </div>
            </div>

            <div className="dv-card">
              <h3>Stock Value Distribution</h3>
              <div className="dv-chart-body">
                <PolarArea data={stockValueData} options={polarOptions} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DataVisualPage;
