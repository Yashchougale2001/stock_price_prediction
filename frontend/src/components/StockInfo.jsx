import React, { useState, useEffect } from "react";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiBarChart2,
  FiActivity,
} from "react-icons/fi";
import { getRealtimeData } from "../services/api";
import Loading from "./Loading";

const StockInfo = ({ symbol }) => {
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStockData();
    // Refresh data every 60 seconds
    const interval = setInterval(fetchStockData, 60000);
    return () => clearInterval(interval);
  }, [symbol]);

  const fetchStockData = async () => {
    try {
      setLoading(true);
      const data = await getRealtimeData(symbol);
      setStockData(data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch stock data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stockData) {
    return <Loading message="Loading stock data..." />;
  }

  if (error) {
    return (
      <div className="card">
        <p style={{ color: "var(--danger-color)" }}>{error}</p>
      </div>
    );
  }

  const priceChange = stockData?.current_price - stockData?.previous_close;
  const priceChangePercent = (priceChange / stockData?.previous_close) * 100;
  const isPositive = priceChange >= 0;

  const formatNumber = (num) => {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
    if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
    return num?.toLocaleString();
  };

  const formatPrice = (price) => {
    return price ? `$${price.toFixed(2)}` : "N/A";
  };

  return (
    <div className="stock-info-grid">
      <div className="stock-info-card">
        <div className="label">Current Price</div>
        <div className={`value ${isPositive ? "positive" : "negative"}`}>
          {formatPrice(stockData?.current_price)}
        </div>
        <div className={`change ${isPositive ? "positive" : "negative"}`}>
          {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}{" "}
          {isPositive ? "+" : ""}
          {priceChange?.toFixed(2)} ({priceChangePercent?.toFixed(2)}%)
        </div>
      </div>

      <div className="stock-info-card">
        <div className="label">Previous Close</div>
        <div className="value">{formatPrice(stockData?.previous_close)}</div>
      </div>

      <div className="stock-info-card">
        <div className="label">Day Range</div>
        <div className="value" style={{ fontSize: "1rem" }}>
          {formatPrice(stockData?.day_low)} - {formatPrice(stockData?.day_high)}
        </div>
      </div>

      <div className="stock-info-card">
        <div className="label">52 Week Range</div>
        <div className="value" style={{ fontSize: "1rem" }}>
          {formatPrice(stockData?.fifty_two_week_low)} -{" "}
          {formatPrice(stockData?.fifty_two_week_high)}
        </div>
      </div>

      <div className="stock-info-card">
        <div className="label">Volume</div>
        <div className="value">{formatNumber(stockData?.volume)}</div>
      </div>

      <div className="stock-info-card">
        <div className="label">Market Cap</div>
        <div className="value">{formatNumber(stockData?.market_cap)}</div>
      </div>

      {stockData?.sector && (
        <div className="stock-info-card">
          <div className="label">Sector</div>
          <div className="value" style={{ fontSize: "1rem" }}>
            {stockData?.sector}
          </div>
        </div>
      )}

      {stockData?.industry && (
        <div className="stock-info-card">
          <div className="label">Industry</div>
          <div className="value" style={{ fontSize: "0.9rem" }}>
            {stockData?.industry}
          </div>
        </div>
      )}
    </div>
  );
};

export default StockInfo;
