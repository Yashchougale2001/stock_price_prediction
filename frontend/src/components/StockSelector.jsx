import React, { useState } from "react";

function StockSelector({ onSelectStock }) {
  const [input, setInput] = useState("");
  const popularStocks = ["AAPL", "GOOGL", "MSFT", "AMZN", "TESLA"];

  const handleSelect = (symbol) => {
    setInput("");
    onSelectStock(symbol);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      handleSelect(input.toUpperCase());
    }
  };

  return (
    <div className="stock-selector">
      <h3>Stock Selector</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter stock symbol (e.g., AAPL)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      <div className="popular-stocks">
        <p>Popular Stocks:</p>
        <div>
          {popularStocks.map((stock) => (
            <button
              key={stock}
              className="stock-btn"
              onClick={() => handleSelect(stock)}
            >
              {stock}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StockSelector;
