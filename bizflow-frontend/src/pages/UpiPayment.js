import React from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/UpiPayment.css";
import "../styles/Dashboard.css";
import Sidebar from "./Sidebar";

function UPIPaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { amount } = location.state || {};

  const handlePaymentComplete = () => {
    // Navigate back to transactions after payment
    alert("Payment completed successfully!");
    navigate("/transactions");
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <div className="upi-payment-container">
          <h1>Complete UPI Payment</h1>
          <p>Amount to Pay: ₹{amount}</p>
          <QRCodeCanvas
            value={`upi://pay?pa=your-vpa@upi&pn=YourName&am=${amount}`}
            size={256}
            bgColor={"#ffffff"}
            fgColor={"#000000"}
            level={"H"}
          />
          <p>Scan the QR code above to complete your payment.</p>
          <button onClick={handlePaymentComplete} className="complete-button">
            Payment Complete
          </button>
        </div>
      </main>
    </div>
  );
}

export default UPIPaymentPage;
