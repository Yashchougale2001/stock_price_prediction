import React, { useState } from "react";
import { FiCpu, FiCheck, FiAlertCircle } from "react-icons/fi";
import { trainModels } from "../services/api";
import Loading from "./Loading";
import { toast } from "react-toastify";

const TrainingPanel = ({ symbol }) => {
  const [loading, setLoading] = useState(false);
  const [trainingResults, setTrainingResults] = useState(null);
  const [epochs, setEpochs] = useState(50);
  const [batchSize, setBatchSize] = useState(32);

  const handleTrain = async () => {
    try {
      setLoading(true);
      setTrainingResults(null);

      toast.info(
        `Training models for ${symbol}... This may take a few minutes.`,
      );

      const results = await trainModels(symbol, epochs, batchSize);
      setTrainingResults(results);

      toast.success("Models trained successfully!");
    } catch (error) {
      console.error("Training error:", error);
      toast.error("Failed to train models. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FiCpu className="card-title-icon" />
            Training Models
          </h3>
        </div>
        <Loading
          message={`Training LSTM and GRU models for ${symbol}... This may take several minutes.`}
        />
        <div
          style={{
            textAlign: "center",
            marginTop: "1rem",
            color: "var(--text-secondary)",
          }}
        >
          <p>Please don't close this page while training is in progress.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FiCpu className="card-title-icon" />
            Train Prediction Models
          </h3>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>
            Train LSTM and GRU models using 5 years of historical data for{" "}
            <strong>{symbol}</strong>.
          </p>

          <div
            style={{
              backgroundColor: "var(--background-hover)",
              padding: "1rem",
              borderRadius: "0.5rem",
              marginBottom: "1.5rem",
            }}
          >
            <h4
              style={{
                marginBottom: "0.5rem",
                fontSize: "0.875rem",
                color: "var(--text-secondary)",
              }}
            >
              Training Configuration
            </h4>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "1rem",
              }}
            >
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Epochs</label>
                <input
                  type="number"
                  value={epochs}
                  onChange={(e) => setEpochs(parseInt(e.target.value))}
                  min={10}
                  max={200}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Batch Size</label>
                <input
                  type="number"
                  value={batchSize}
                  onChange={(e) => setBatchSize(parseInt(e.target.value))}
                  min={16}
                  max={128}
                />
              </div>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleTrain}
            style={{ width: "100%" }}
          >
            <FiCpu />
            Start Training
          </button>
        </div>

        <div
          style={{
            backgroundColor: "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            padding: "1rem",
            borderRadius: "0.5rem",
            display: "flex",
            alignItems: "flex-start",
            gap: "0.75rem",
          }}
        >
          <FiAlertCircle
            style={{ color: "var(--warning-color)", marginTop: "2px" }}
          />
          <div>
            <p
              style={{
                color: "var(--warning-color)",
                fontWeight: 500,
                marginBottom: "0.25rem",
              }}
            >
              Important Notes
            </p>
            <ul
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
                paddingLeft: "1rem",
                margin: 0,
              }}
            >
              <li>Training may take 5-15 minutes depending on the data</li>
              <li>Both LSTM and GRU models will be trained simultaneously</li>
              <li>Models will be saved and can be reused for predictions</li>
              <li>Previous models for this stock will be overwritten</li>
            </ul>
          </div>
        </div>
      </div>

      {trainingResults && (
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <div className="card-header">
            <h3 className="card-title">
              <FiCheck style={{ color: "var(--success-color)" }} />
              Training Results
            </h3>
          </div>

          <div className="model-comparison">
            <div className="model-card">
              <h4>LSTM Model Metrics</h4>
              <div className="metrics-grid">
                <div className="metric">
                  <div className="label">RMSE</div>
                  <div className="value">
                    {trainingResults.results.lstm.rmse?.toFixed(4)}
                  </div>
                </div>
                <div className="metric">
                  <div className="label">MAE</div>
                  <div className="value">
                    {trainingResults.results.lstm.mae?.toFixed(4)}
                  </div>
                </div>
                <div className="metric">
                  <div className="label">MAPE</div>
                  <div className="value">
                    {trainingResults.results.lstm.mape?.toFixed(2)}%
                  </div>
                </div>
                <div className="metric">
                  <div className="label">R² Score</div>
                  <div className="value">
                    {trainingResults.results.lstm.r2_score?.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>

            <div className="model-card">
              <h4>GRU Model Metrics</h4>
              <div className="metrics-grid">
                <div className="metric">
                  <div className="label">RMSE</div>
                  <div className="value">
                    {trainingResults.results.gru.rmse?.toFixed(4)}
                  </div>
                </div>
                <div className="metric">
                  <div className="label">MAE</div>
                  <div className="value">
                    {trainingResults.results.gru.mae?.toFixed(4)}
                  </div>
                </div>
                <div className="metric">
                  <div className="label">MAPE</div>
                  <div className="value">
                    {trainingResults.results.gru.mape?.toFixed(2)}%
                  </div>
                </div>
                <div className="metric">
                  <div className="label">R² Score</div>
                  <div className="value">
                    {trainingResults.results.gru.r2_score?.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "1.5rem",
              padding: "1rem",
              backgroundColor: "rgba(34, 197, 94, 0.1)",
              borderRadius: "0.5rem",
              textAlign: "center",
            }}
          >
            <p style={{ color: "var(--success-color)" }}>
              ✓ Models trained successfully! You can now view predictions in the
              Predictions tab.
            </p>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: "1.5rem" }}>
        <div className="card-header">
          <h3 className="card-title">Model Information</h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "1.5rem",
          }}
        >
          <div>
            <h4
              style={{ color: "var(--primary-color)", marginBottom: "0.75rem" }}
            >
              LSTM (Long Short-Term Memory)
            </h4>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
                lineHeight: "1.6",
              }}
            >
              LSTM networks are designed to learn long-term dependencies in
              sequential data. They use special gates (forget, input, output) to
              control information flow, making them excellent for capturing
              complex patterns in stock price movements.
            </p>
          </div>
          <div>
            <h4
              style={{ color: "var(--success-color)", marginBottom: "0.75rem" }}
            >
              GRU (Gated Recurrent Unit)
            </h4>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
                lineHeight: "1.6",
              }}
            >
              GRU is a simplified version of LSTM with fewer parameters. It
              combines the forget and input gates into a single update gate,
              making it faster to train while still effectively capturing
              temporal dependencies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingPanel;
