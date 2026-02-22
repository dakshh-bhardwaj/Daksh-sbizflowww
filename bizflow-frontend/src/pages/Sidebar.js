import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import dashboardpng from "../assets/dashboard.png";
import inventorypng from "../assets/inventory.png";
import transactionpng from "../assets/card-payment.png";
import datapng from "../assets/analysis.png";
import billpng from "../assets/bill.png";
import salespng from "../assets/business-intelligence.png";
import notificationpng from "../assets/notification.png";
import supplierpng from "../assets/supplier.png";

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        window.alert("You have successfully logged out.");
        navigate("/login");
    };

    const menuItems = [
        { path: "/dashboard", label: "Dashboard", icon: dashboardpng },
        { path: "/inventory", label: "Inventory", icon: inventorypng },
        { path: "/transactions", label: "Transactions", icon: transactionpng },
        { path: "/data-visual", label: "Data Visualization", icon: datapng },
        { path: "/billcreation", label: "Bill Creation", icon: billpng },
        { path: "/sales-prediction", label: "Sales Prediction", icon: salespng },
        { path: "/notifications", label: "Notifications", icon: notificationpng },
        { path: "/supplier-portal", label: "Supplier Portal", icon: supplierpng },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <Link to="/" className="logo" style={{ textDecoration: "none", color: "#00d4ff" }}>
                    BizFlow
                </Link>
            </div>
            <ul className="sidebar-menu">
                {menuItems.map((item) => (
                    <li key={item.path}>
                        <Link
                            to={item.path}
                            className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`}
                        >
                            {item.label}
                            <img src={item.icon} alt={item.label} className="dashboard-img" />
                        </Link>
                    </li>
                ))}
                <li>
                    <button className="logout-btn" onClick={handleLogout}>
                        <i className="fas fa-sign-out-alt"></i> Logout
                    </button>
                </li>
            </ul>
        </aside>
    );
};

export default Sidebar;
