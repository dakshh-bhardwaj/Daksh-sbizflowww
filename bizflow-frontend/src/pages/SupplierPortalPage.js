import React, { useState, useEffect } from "react";
import "../styles/Dashboard.css";
import "../styles/SupplierPortal.css";
import Sidebar from "./Sidebar";

// Utility function to format dates to month-year format
const formatMonthYear = (date) => {
  const options = { year: 'numeric', month: 'long' };
  return new Date(date).toLocaleDateString(undefined, options);
};

const SupplierPortalPage = () => {
  const [loading, setLoading] = useState(true);
  const [statuses, setStatuses] = useState({
    SUP129: { lastOrder: "2024-12-01" },
    SUP128: { lastOrder: "2024-11-28" },
    SUP127: { lastOrder: "2024-12-05" },
    SUP126: { lastOrder: "2024-12-03" },
    SUP125: { lastOrder: "2024-11-11" },
    SUP124: { lastOrder: "2024-11-12" },
    SUP123: { lastOrder: "2024-10-10" },
    SUP122: { lastOrder: "2024-10-05" }
  });

  const handleStatusChange = (supplierId, newStatus) => {
    setStatuses((prevStatuses) => ({
      ...prevStatuses,
      [supplierId]: {
        ...prevStatuses[supplierId],
        status: newStatus,
      },
    }));
  };

  useEffect(() => {
    // Simulate a loading process (e.g., data fetching)
    setTimeout(() => {
      setLoading(false); // Stop loading after 3 seconds
    }, 3000);
  }, []);

  // Group suppliers by the month of their last order
  const groupedByMonth = Object.entries(statuses).reduce((groups, [supplierId, data]) => {
    const monthYear = formatMonthYear(data.lastOrder); // Format date to Month-Year
    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    groups[monthYear].push({ supplierId, ...data });
    return groups;
  }, {});

  return (
    <div className="dashboard-container">
      <Sidebar />

      {/* Main Content */}
      <main className="main-content">
        <header>
          <h2>Supplier Management Portal</h2>
        </header>

        {/* Loading Indicator */}
        {loading ? (
          <div className="loader">
            <div className="circle"></div>
          </div>
        ) : (
          <section className="supplier-section">
            <h3>Supplier List</h3>

            {Object.keys(groupedByMonth).map((monthYear) => (
              <div key={monthYear} className="month-group">
                <h4>{monthYear}</h4>
                <div className="supplier-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Supplier ID</th>
                        <th>Supplier Name</th>
                        <th>Contact</th>
                        <th>Last Order</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedByMonth[monthYear].map(({ supplierId, status, lastOrder }) => (
                        <tr key={supplierId}>
                          <td>{supplierId}</td>
                          <td>
                            {
                              {
                                SUP129: "ABC Supplies Ltd.",
                                SUP128: "XYZ Wholesale",
                                SUP127: "Global Traders",
                                SUP126: "EcoMart Ltd.",
                                SUP125: "ABC Supplies Ltd.",
                                SUP124: "Global Traders",
                                SUP123: "EcoMart Ltd.",
                                SUP122: "ABC Supplies Ltd.",
                              }[supplierId]
                            }
                          </td>
                          <td>
                            {
                              {
                                SUP129: "+1 234 567 890",
                                SUP128: "+1 987 654 321",
                                SUP127: "+1 555 666 777",
                                SUP126: "+1 222 333 444",
                                SUP125: "+1 234 567 890",
                                SUP124: "+1 555 666 777",
                                SUP123: "+1 222 333 444",
                                SUP122: "+1 234 567 890"
                              }[supplierId]
                            }
                          </td>
                          <td>{lastOrder}</td>
                          <td>
                            <select
                              value={status}
                              onChange={(e) =>
                                handleStatusChange(supplierId, e.target.value)
                              }
                            >
                              <option value="Delivered">Delivered</option>
                              <option value="Delivery Pending">
                                Delivery Pending
                              </option>
                              <option value="In Progress">In Progress</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default SupplierPortalPage;