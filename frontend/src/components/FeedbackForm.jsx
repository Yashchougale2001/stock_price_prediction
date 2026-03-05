import React, { useState } from "react";
import { FiSend, FiMessageSquare } from "react-icons/fi";
import { submitFeedback } from "../services/api";
import { toast } from "react-toastify";

const FeedbackForm = ({ symbol }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      toast.warning("Please select a rating");
      return;
    }

    try {
      setLoading(true);
      await submitFeedback({
        symbol: symbol || "GENERAL",
        rating,
        comment,
        email: email || undefined,
      });

      toast.success("Thank you for your feedback!");
      setSubmitted(true);
      setRating(0);
      setComment("");
      setEmail("");
    } catch (error) {
      console.error("Feedback error:", error);
      toast.error("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="card">
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              backgroundColor: "rgba(34, 197, 94, 0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.5rem",
            }}
          >
            <FiMessageSquare
              size={32}
              style={{ color: "var(--success-color)" }}
            />
          </div>
          <h3 style={{ marginBottom: "0.5rem" }}>Thank You!</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            Your feedback has been submitted successfully.
          </p>
          <button
            className="btn btn-secondary"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Feedback
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <FiMessageSquare className="card-title-icon" />
          Share Your Feedback
        </h3>
      </div>

      <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
        Help us improve FORTEL by sharing your experience and suggestions.
        {symbol && ` Currently reviewing: ${symbol}`}
      </p>

      <form onSubmit={handleSubmit} className="feedback-form">
        <div className="form-group">
          <label>How would you rate your experience? *</label>
          <div className="rating-group">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={`rating-btn ${rating === value ? "active" : ""}`}
                onClick={() => setRating(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "0.5rem",
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
            }}
          >
            <span>Poor</span>
            <span>Excellent</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="comment">Your Comments</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts, suggestions, or report any issues..."
            rows={5}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email (optional)</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />
          <small
            style={{ color: "var(--text-secondary)", fontSize: "0.75rem" }}
          >
            We'll only use this to follow up on your feedback if needed.
          </small>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: "100%" }}
        >
          <FiSend />
          {loading ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;
