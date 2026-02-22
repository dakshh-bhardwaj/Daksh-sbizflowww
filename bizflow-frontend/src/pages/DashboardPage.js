import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Chart theme config
const chartDefaults = {
  color: "#8892a4",
  borderColor: "rgba(255,255,255,0.04)",
};

const DashboardPage = () => {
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

  // Revenue Line Chart
  const revenueChartData = analytics
    ? {
      labels: analytics.monthlyRevenue.map((m) => {
        const [y, mo] = m.month.split("-");
        return new Date(y, mo - 1).toLocaleString("default", { month: "short", year: "2-digit" });
      }),
      datasets: [
        {
          label: "Revenue (₹)",
          data: analytics.monthlyRevenue.map((m) => m.revenue),
          borderColor: "#00d4ff",
          backgroundColor: "rgba(0, 212, 255, 0.08)",
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "#00d4ff",
          pointBorderColor: "#06080d",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: "Units Sold",
          data: analytics.monthlyRevenue.map((m) => m.units_sold),
          borderColor: "#7c3aed",
          backgroundColor: "rgba(124, 58, 237, 0.08)",
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "#7c3aed",
          pointBorderColor: "#06080d",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          yAxisID: "y1",
        },
      ],
    }
    : null;

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: chartDefaults.color, usePointStyle: true, padding: 20 } },
      tooltip: {
        backgroundColor: "#0f1420",
        borderColor: "rgba(0,212,255,0.15)",
        borderWidth: 1,
        titleColor: "#e8ecf4",
        bodyColor: "#8892a4",
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
      y: { grid: { color: chartDefaults.borderColor }, ticks: { color: chartDefaults.color } },
      y1: { position: "right", grid: { display: false }, ticks: { color: "#7c3aed" } },
    },
  };

  // Revenue Doughnut
  const doughnutData = analytics
    ? {
      labels: analytics.revenueByItem.map((i) => i.item_name),
      datasets: [
        {
          data: analytics.revenueByItem.map((i) => i.revenue),
          backgroundColor: [
            "#00d4ff", "#7c3aed", "#00e676", "#ffab00", "#ff4757", "#36a2eb",
          ],
          borderColor: "#06080d",
          borderWidth: 3,
          hoverBorderColor: "#0f1420",
          hoverOffset: 6,
        },
      ],
    }
    : null;

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: chartDefaults.color, usePointStyle: true, padding: 14, font: { size: 11 } },
      },
      tooltip: {
        backgroundColor: "#0f1420",
        borderColor: "rgba(0,212,255,0.15)",
        borderWidth: 1,
        titleColor: "#e8ecf4",
        bodyColor: "#8892a4",
        padding: 12,
        cornerRadius: 8,
      },
    },
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        {loading ? (
          <div className="dash-loading">Loading analytics...</div>
        ) : analytics ? (
          <>
            {/* Summary Cards */}
            <div className="dash-stats-row">
              <div className="dash-stat-card">
                <span className="dash-stat-label">Total Revenue</span>
                <span className="dash-stat-value">₹{Number(analytics.summary.totalRevenue).toLocaleString()}</span>
                <span className="dash-stat-icon">💰</span>
              </div>
              <div className="dash-stat-card">
                <span className="dash-stat-label">Transactions</span>
                <span className="dash-stat-value">{analytics.summary.totalTransactions}</span>
                <span className="dash-stat-icon">📊</span>
              </div>
              <div className="dash-stat-card">
                <span className="dash-stat-label">Inventory Items</span>
                <span className="dash-stat-value">{analytics.summary.totalItems}</span>
                <span className="dash-stat-icon">📦</span>
              </div>
              <div className="dash-stat-card dash-stat-card--alert">
                <span className="dash-stat-label">Low Stock</span>
                <span className="dash-stat-value">{analytics.summary.lowStockCount}</span>
                <span className="dash-stat-icon">⚠️</span>
              </div>
            </div>

            {/* Charts Row */}
            <div className="dash-charts-row">
              <div className="dash-chart-card dash-chart-card--wide">
                <h3 className="dash-chart-title">Revenue & Sales Trend</h3>
                <div className="dash-chart-body">
                  {revenueChartData && <Line data={revenueChartData} options={revenueChartOptions} />}
                </div>
              </div>
              <div className="dash-chart-card">
                <h3 className="dash-chart-title">Revenue by Product</h3>
                <div className="dash-chart-body">
                  {doughnutData && <Doughnut data={doughnutData} options={doughnutOptions} />}
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="quick-links">
              <Link to="/inventory" className="quick-link">
                <i className="fas fa-box"></i>
                <h3>Manage Inventory</h3>
                <p>Track your products and manage stock.</p>
              </Link>
              <Link to="/transactions" className="quick-link">
                <i className="fas fa-exchange-alt"></i>
                <h3>View Transactions</h3>
                <p>Analyze and track your business transactions.</p>
              </Link>
              <Link to="/data-visual" className="quick-link">
                <i className="fas fa-chart-line"></i>
                <h3>Full Analytics</h3>
                <p>Deep-dive into your business data.</p>
              </Link>
              <Link to="/notifications" className="quick-link">
                <i className="fas fa-bell"></i>
                <h3>Notifications</h3>
                <p>Stay updated with the latest alerts.</p>
              </Link>
            </div>
          </>
        ) : (
          <div className="dash-loading">Failed to load analytics data.</div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
