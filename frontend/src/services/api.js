import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Stock APIs
export const searchStocks = async (query) => {
  const response = await api.get(`/stocks/search?q=${query}`);
  return response.data;
};

export const getStockInfo = async (symbol) => {
  const response = await api.get(`/stocks/${symbol}/info`);
  return response.data;
};

export const getRealtimeData = async (symbol) => {
  const response = await api.get(`/stocks/${symbol}/realtime`);
  return response.data;
};

export const getHistoricalData = async (symbol, period = "5y") => {
  const response = await api.get(
    `/stocks/${symbol}/historical?period=${period}`,
  );
  return response.data;
};

// Prediction APIs
export const trainModels = async (symbol, epochs = 50, batchSize = 32) => {
  const response = await api.post(`/predictions/train/${symbol}`, {
    epochs,
    batch_size: batchSize,
  });
  return response.data;
};

export const getPredictions = async (symbol, model = "lstm", days = 30) => {
  const response = await api.get(
    `/predictions/predict/${symbol}?model=${model}&days=${days}`,
  );
  return response.data;
};

export const compareModels = async (symbol) => {
  const response = await api.get(`/predictions/compare/${symbol}`);
  return response.data;
};

// Feedback API
export const submitFeedback = async (feedbackData) => {
  const response = await api.post("/stocks/feedback", feedbackData);
  return response.data;
};

// Health check
export const healthCheck = async () => {
  const response = await api.get("/health");
  return response.data;
};

export default api;
