import React, { useState, useEffect, useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { searchStocks } from "../services/api";

const Navbar = ({ onStockSelect, selectedStock }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delaySearch = setTimeout(async () => {
      if (searchQuery.length >= 1) {
        setIsSearching(true);
        try {
          const results = await searchStocks(searchQuery);
          setSearchResults(results.results || []);
          setShowResults(true);
        } catch (error) {
          console.error("Search error:", error);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  const handleSelectStock = (stock) => {
    onStockSelect(stock);
    setSearchQuery("");
    setShowResults(false);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
  };

  return (
    <nav className="navbar">
      <div>
        <h2>
          {selectedStock
            ? `${selectedStock.name} (${selectedStock.symbol})`
            : "Select a Stock to Begin"}
        </h2>
      </div>

      <div className="search-container" ref={searchRef}>
        <FiSearch className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search stocks (e.g., AAPL, Google)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchResults.length > 0 && setShowResults(true)}
        />
        {searchQuery && (
          <button
            onClick={clearSearch}
            style={{
              position: "absolute",
              right: "0.75rem",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            <FiX />
          </button>
        )}

        {showResults && (
          <div className="search-results">
            {isSearching ? (
              <div className="search-result-item">
                <span>Searching...</span>
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((stock) => (
                <div
                  key={stock.symbol}
                  className="search-result-item"
                  onClick={() => handleSelectStock(stock)}
                >
                  <span className="symbol">{stock.symbol}</span>
                  <span className="name">{stock.name}</span>
                </div>
              ))
            ) : searchQuery.length > 0 ? (
              <div className="search-result-item">
                <span>No results found</span>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
