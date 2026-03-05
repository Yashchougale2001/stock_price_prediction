import React from "react";
import StockInfo from "./StockInfo";
import StockChart from "./StockChart";
import PredictionChart from "./PredictionChart";
import ModelComparison from "./ModelComparison";
import TrainingPanel from "./TrainingPanel";
import FeedbackForm from "./FeedbackForm";
import { FiTrendingUp } from "react-icons/fi";

const Dashboard = ({ selectedStock, activeTab, setActiveTab }) => {
  if (!selectedStock && activeTab !== "feedback") {
    return (
      <div className="empty-state">
        <FiTrendingUp className="empty-state-icon" />
        <h3>Welcome to FORTEL</h3>
        <p>Search and select a stock to view predictions and analysis</p>
        <div style={{ marginTop: "2rem", color: "var(--text-secondary)" }}>
          <p>Try searching for:</p>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "center",
              marginTop: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            {["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN"].map((symbol) => (
              <span key={symbol} className="badge badge-info">
                {symbol}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <>
            <StockInfo symbol={selectedStock.symbol} />
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Quick Overview</h3>
              </div>
              <StockChart symbol={selectedStock.symbol} period="1y" />
            </div>
          </>
        );

      case "historical":
        return (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Historical Price Data</h3>
            </div>
            <StockChart symbol={selectedStock.symbol} showControls={true} />
          </div>
        );

      case "predictions":
        return <PredictionChart symbol={selectedStock.symbol} />;

      case "comparison":
        return <ModelComparison symbol={selectedStock.symbol} />;

      case "training":
        return <TrainingPanel symbol={selectedStock.symbol} />;

      case "feedback":
        return <FeedbackForm symbol={selectedStock?.symbol} />;

      default:
        return null;
    }
  };

  return <div className="dashboard">{renderContent()}</div>;
};

export default Dashboard;
