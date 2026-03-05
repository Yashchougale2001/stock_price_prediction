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
import { getHistoricalData } from "../services/api";
import Loading from "./Loading";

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

const StockChart = ({
  symbol,
  period: defaultPeriod = "1y",
  showControls = false,
}) => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState(defaultPeriod);

  const periods = [
    { value: "7d", label: "7D" },
    { value: "1mo", label: "1M" },
    { value: "3mo", label: "3M" },
    { value: "6mo", label: "6M" },
    { value: "1y", label: "1Y" },
    { value: "2y", label: "2Y" },
    { value: "5y", label: "5Y" },
  ];

  useEffect(() => {
    fetchChartData();
  }, [symbol, period]);

  const fetchChartData = async () => {
    try {
      setLoading(true);
      const data = await getHistoricalData(symbol, period);

      const labels = data.data.map((item) => item.date);
      const prices = data.data.map((item) => item.close);
      const volumes = data.data.map((item) => item.volume);

      setChartData({
        labels,
        datasets: [
          {
            label: "Close Price",
            data: prices,
            borderColor: "#6366f1",
            backgroundColor: "rgba(99, 102, 241, 0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.1,
            pointRadius: 0,
            pointHoverRadius: 6,
          },
        ],
        volumes,
      });
      setError(null);
    } catch (err) {
      setError("Failed to fetch chart data");
      console.error(err);
    } finally {
      setLoading(false);
    }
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
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(26, 26, 46, 0.95)",
        titleColor: "#fff",
        bodyColor: "#a1a1aa",
        borderColor: "#27273f",
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (items) => {
            return `Date: ${items[0].label}`;
          },
          label: (item) => {
            return `Price: $${item.raw.toFixed(2)}`;
          },
        },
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

  if (loading) {
    return <Loading message="Loading chart data..." />;
  }

  if (error) {
    return (
      <div className="card">
        <p style={{ color: "var(--danger-color)" }}>{error}</p>
      </div>
    );
  }

  return (
    <div>
      {showControls && (
        <div className="chart-controls">
          {periods.map((p) => (
            <button
              key={p.value}
              className={`chart-btn ${period === p.value ? "active" : ""}`}
              onClick={() => setPeriod(p.value)}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <div className="chart-container">
        {chartData && <Line data={chartData} options={options} />}
      </div>
    </div>
  );
};

export default StockChart;
