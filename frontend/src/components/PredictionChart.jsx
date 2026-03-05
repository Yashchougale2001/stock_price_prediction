import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { getPredictions, getHistoricalData } from "../services/api";
import Loading from "./Loading";
import { toast } from "react-toastify";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const PredictionChart = ({ symbol }) => {
  const [predictions, setPredictions] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modelType, setModelType] = useState("lstm");
  const [predictionDays, setPredictionDays] = useState(30);

  useEffect(() => {
    fetchData();
  }, [symbol, modelType, predictionDays]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch historical data (last 60 days)
      const historical = await getHistoricalData(symbol, "3mo");
      const last60Days = historical.data.slice(-60);
      setHistoricalData(last60Days);

      // Fetch predictions
      const predictionData = await getPredictions(
        symbol,
        modelType,
        predictionDays,
      );
      setPredictions(predictionData);
    } catch (err) {
      if (err.response?.status === 404) {
        setError("Model not trained. Please train the model first.");
        toast.warning("Model not found. Please train the model first.");
      } else {
        setError("Failed to fetch predictions");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: [
      ...(historicalData?.map((item) => item.date) || []),
      ...(predictions?.predictions?.map((item) => item.date) || []),
    ],
    datasets: [
      {
        label: "Historical Price",
        data: [
          ...(historicalData?.map((item) => item.close) || []),
          ...Array(predictions?.predictions?.length || 0).fill(null),
        ],
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0,
      },
      {
        label: `${modelType.toUpperCase()} Prediction`,
        data: [
          ...Array(historicalData?.length || 0).fill(null),
          ...(predictions?.predictions?.map((item) => item.price) || []),
        ],
        borderColor: "#22c55e",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        borderWidth: 2,
        borderDash: [5, 5],
        fill: true,
        tension: 0.1,
        pointRadius: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#a1a1aa",
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: "rgba(26, 26, 46, 0.95)",
        titleColor: "#fff",
        bodyColor: "#a1a1aa",
        borderColor: "#27273f",
        borderWidth: 1,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(39, 39, 63, 0.5)",
        },
        ticks: {
          color: "#a1a1aa",
          maxTicksLimit: 15,
        },
      },
      y: {
        grid: {
          color: "rgba(39, 39, 63, 0.5)",
        },
        ticks: {
          color: "#a1a1aa",
          callback: (value) => `$${value.toFixed(2)}`,
        },
      },
    },
  };

  if (loading) {
    return <Loading message="Loading predictions..." />;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Price Predictions</h3>
          <div style={{ display: "flex", gap: "1rem" }}>
            <div className="select-wrapper">
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "var(--background-hover)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "0.5rem",
                  color: "var(--text-primary)",
                }}
              >
                <option value="lstm">LSTM Model</option>
                <option value="gru">GRU Model</option>
              </select>
            </div>
            <div className="select-wrapper">
              <select
                value={predictionDays}
                onChange={(e) => setPredictionDays(parseInt(e.target.value))}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "var(--background-hover)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "0.5rem",
                  color: "var(--text-primary)",
                }}
              >
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={30}>30 Days</option>
              </select>
            </div>
          </div>
        </div>

        {error ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem",
              color: "var(--text-secondary)",
            }}
          >
            <p>{error}</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: "1rem" }}
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="chart-container" style={{ height: "450px" }}>
              <Line data={chartData} options={options} />
            </div>

            {predictions && (
              <div style={{ marginTop: "2rem" }}>
                <h4
                  style={{
                    marginBottom: "1rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Prediction Summary
                </h4>
                <div className="stock-info-grid">
                  <div className="stock-info-card">
                    <div className="label">Last Actual Price</div>
                    <div className="value">
                      ${predictions.last_actual_price?.toFixed(2)}
                    </div>
                  </div>
                  <div className="stock-info-card">
                    <div className="label">Predicted (Day 1)</div>
                    <div className="value">
                      ${predictions.predictions[0]?.price?.toFixed(2)}
                    </div>
                  </div>
                  <div className="stock-info-card">
                    <div className="label">
                      Predicted (Day {predictionDays})
                    </div>
                    <div className="value">
                      $
                      {predictions.predictions[
                        predictionDays - 1
                      ]?.price?.toFixed(2)}
                    </div>
                  </div>
                  <div className="stock-info-card">
                    <div className="label">Model Used</div>
                    <div className="value">{predictions.model_type}</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {predictions && (
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <div className="card-header">
            <h3 className="card-title">Detailed Predictions</h3>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="predictions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Predicted Price</th>
                  <th>Change from Current</th>
                </tr>
              </thead>
              <tbody>
                {predictions.predictions.map((pred, index) => {
                  const change = pred.price - predictions.last_actual_price;
                  const changePercent =
                    (change / predictions.last_actual_price) * 100;
                  const isPositive = change >= 0;

                  return (
                    <tr key={index}>
                      <td>{pred.date}</td>
                      <td>${pred.price.toFixed(2)}</td>
                      <td
                        style={{
                          color: isPositive
                            ? "var(--success-color)"
                            : "var(--danger-color)",
                        }}
                      >
                        {isPositive ? "+" : ""}
                        {change.toFixed(2)} ({changePercent.toFixed(2)}%)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionChart;
