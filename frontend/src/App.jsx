import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Loading from "./components/Loading";

import { healthCheck } from "./services/api";

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [isApiHealthy, setIsApiHealthy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      await healthCheck();
      setIsApiHealthy(true);
    } catch (error) {
      console.error("API health check failed:", error);
      setIsApiHealthy(false);
    } finally {
      setLoading(false);
    }
  };

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
    setActiveTab("dashboard");
  };

  if (loading) {
    return <Loading message="Connecting to FORTEL API..." />;
  }

  if (!isApiHealthy) {
    return (
      <div className="app">
        <div
          className="error-container"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <h1 style={{ color: "#ef4444", marginBottom: "1rem" }}>
            API Connection Error
          </h1>
          <p style={{ color: "#a1a1aa", marginBottom: "2rem" }}>
            Unable to connect to the FORTEL backend server. Please ensure the
            server is running.
          </p>
          <button className="btn btn-primary" onClick={checkApiHealth}>
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedStock={selectedStock}
        />
        <div className="main-content">
          <Navbar
            onStockSelect={handleStockSelect}
            selectedStock={selectedStock}
          />
          <Dashboard
            selectedStock={selectedStock}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </div>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </div>
    </Router>
  );
}

export default App;
