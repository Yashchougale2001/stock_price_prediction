import React from "react";
import {
  FiTrendingUp,
  FiBarChart2,
  FiActivity,
  FiSettings,
  FiMessageSquare,
  FiHome,
  FiCpu,
} from "react-icons/fi";

const Sidebar = ({ activeTab, setActiveTab, selectedStock }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: FiHome },
    { id: "historical", label: "Historical Data", icon: FiBarChart2 },
    { id: "predictions", label: "Predictions", icon: FiTrendingUp },
    { id: "comparison", label: "Model Comparison", icon: FiActivity },
    { id: "training", label: "Train Models", icon: FiCpu },
    { id: "feedback", label: "Feedback", icon: FiMessageSquare },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <FiTrendingUp className="sidebar-logo-icon" />
        <h1>FORTEL</h1>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={activeTab === item.id ? "active" : ""}
                onClick={() => setActiveTab(item.id)}
                disabled={
                  !selectedStock &&
                  item.id !== "dashboard" &&
                  item.id !== "feedback"
                }
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div
        className="sidebar-footer"
        style={{
          marginTop: "auto",
          paddingTop: "1rem",
          borderTop: "1px solid var(--border-color)",
          fontSize: "0.75rem",
          color: "var(--text-secondary)",
        }}
      >
        <p>FORTEL v1.0</p>
        <p>Stock Price Prediction</p>
      </div>
    </aside>
  );
};

export default Sidebar;
