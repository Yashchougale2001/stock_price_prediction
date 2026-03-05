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
} from "chart.js";
import { Line } from "react-chartjs-2";
import { compareModels } from "../services/api";
import Loading from "./Loading";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

const ModelComparison = ({ symbol }) => {
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchComparisonData();
  }, [symbol]);

  const fetchComparisonData = async () => {
    try {
      setLoading(true);
      const data = await compareModels(symbol);
      setComparisonData(data);
      setError(null);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(
          "Models not trained. Please train both LSTM and GRU models first.",
        );
      } else {
        setError("Failed to fetch comparison data");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Comparing models..." />;
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Model Comparison</h3>
        </div>
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--text-secondary)",
          }}
        >
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const chartData = {
    labels: comparisonData?.comparison?.map((item) => item.date) || [],
    datasets: [
      {
        label: "LSTM Prediction",
        data: comparisonData?.comparison?.map((item) => item.lstm_price) || [],
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        borderWidth: 2,
        tension: 0.1,
        pointRadius: 2,
      },
      {
        label: "GRU Prediction",
        data: comparisonData?.comparison?.map((item) => item.gru_price) || [],
        borderColor: "#22c55e",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        borderWidth: 2,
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
          maxTicksLimit: 10,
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

  // Calculate average difference
  const avgDifference =
    comparisonData?.comparison?.reduce(
      (sum, item) => sum + item.difference,
      0,
    ) / (comparisonData?.comparison?.length || 1);

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">LSTM vs GRU Comparison</h3>
        </div>
        <div className="chart-container" style={{ height: "400px" }}>
          <Line data={chartData} options={options} />
        </div>
      </div>

      <div className="model-comparison" style={{ marginTop: "1.5rem" }}>
        <div className="model-card">
          <h4>LSTM Model</h4>
          <p
            style={{
              color: "var(--text-secondary)",
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            Long Short-Term Memory - Better for capturing long-term dependencies
          </p>
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                First Prediction:
              </span>
              <span>
                ${comparisonData?.lstm?.predictions[0]?.price?.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                Last Prediction:
              </span>
              <span>
                $
                {comparisonData?.lstm?.predictions[
                  comparisonData?.lstm?.predictions.length - 1
                ]?.price?.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="model-card">
          <h4>GRU Model</h4>
          <p
            style={{
              color: "var(--text-secondary)",
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            Gated Recurrent Unit - Faster training, good for short-term patterns
          </p>
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                First Prediction:
              </span>
              <span>
                ${comparisonData?.gru?.predictions[0]?.price?.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                Last Prediction:
              </span>
              <span>
                $
                {comparisonData?.gru?.predictions[
                  comparisonData?.gru?.predictions.length - 1
                ]?.price?.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1.5rem" }}>
        <div className="card-header">
          <h3 className="card-title">Comparison Statistics</h3>
        </div>
        <div className="stock-info-grid">
          <div className="stock-info-card">
            <div className="label">Average Price Difference</div>
            <div className="value">${avgDifference?.toFixed(2)}</div>
          </div>
          <div className="stock-info-card">
            <div className="label">Last Actual Price</div>
            <div className="value">
              ${comparisonData?.lstm?.last_actual_price?.toFixed(2)}
            </div>
          </div>
          <div className="stock-info-card">
            <div className="label">Prediction Period</div>
            <div className="value">30 Days</div>
          </div>
          <div className="stock-info-card">
            <div className="label">Data Points</div>
            <div className="value">{comparisonData?.comparison?.length}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1.5rem" }}>
        <div className="card-header">
          <h3 className="card-title">Detailed Comparison</h3>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="predictions-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>LSTM Price</th>
                <th>GRU Price</th>
                <th>Difference</th>
              </tr>
            </thead>
            <tbody>
              {comparisonData?.comparison?.map((item, index) => (
                <tr key={index}>
                  <td>{item.date}</td>
                  <td>${item.lstm_price?.toFixed(2)}</td>
                  <td>${item.gru_price?.toFixed(2)}</td>
                  <td>${item.difference?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ModelComparison;
