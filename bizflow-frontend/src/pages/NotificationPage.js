// src/pages/NotificationPage.js
import React from "react";
import "../styles/Notification.css";
import "../styles/Dashboard.css";
import Sidebar from "./Sidebar";

const NotificationPage = () => {
  return (
    <div className="dashboard-container">
      <Sidebar />

      {/* Main Content */}
      <main className="main-content">
        <section className="notification-section">
          <h1>Notifications</h1>
          <ul className="notification-list">
            <li className="notification-item">
              <p><strong>New Transaction:</strong> Your recent transaction was successful.</p>
              <span className="notification-time">5 mins ago</span>
            </li>
            <li className="notification-item">
              <p><strong>Stock Alert:</strong> Product A is running low on stock.</p>
              <span className="notification-time">1 hour ago</span>
            </li>
            <li className="notification-item">
              <p><strong>System Update:</strong> BizFlow has been updated to version 1.1.0.</p>
              <span className="notification-time">Yesterday</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
};

export default NotificationPage;
