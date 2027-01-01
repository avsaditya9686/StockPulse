
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  Clock,
  DollarSign,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./App.css";

const API_URL = "http://localhost:8000";

const DEFAULT_TICKERS = ["AAPL", "TSLA", "NVDA", "MSFT"];

function formatPrice(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatNumber(value) {
  if (value === null || value === undefined) return "—";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function App() {
  const [ticker, setTicker] = useState("AAPL");
  const [searchInput, setSearchInput] = useState("");
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeRange, setActiveRange] = useState("1M");

  const fetchStock = async (symbol = ticker) => {
    const cleanSymbol = symbol.trim().toUpperCase();

    if (!/^[A-Z0-9.^-]{1,15}$/.test(cleanSymbol)) {
      setError("Please enter a valid stock ticker.");
      return;
    }

    setLoading(true);
    setError("");
    setTicker(cleanSymbol);

    try {
      const response = await axios.get(
        `${API_URL}/stock/${encodeURIComponent(cleanSymbol)}`,
        { timeout: 15000 }
      );

      const result = response.data;

      if (!result || !Array.isArray(result.prices) || result.prices.length === 0) {
        throw new Error("No stock price data was returned.");
      }

      setStockData(result);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Stock API error:", err);

      if (err.response) {
        setError(
          `Backend error (${err.response.status}). Check your stock API.`
        );
      } else if (err.code === "ECONNABORTED") {
        setError("The request timed out. Please try again.");
      } else {
        setError(
          err.message || "Unable to connect to the backend. Is FastAPI running?"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock("AAPL");
  }, []);

  const chartData = useMemo(() => {
    if (!stockData?.prices) return [];

    return stockData.prices
      .map((item) => ({
        date: item.Date,
        label: formatDate(item.Date),
        price: Number(item.Close),
        open: Number(item.Open),
        high: Number(item.High),
        low: Number(item.Low),
        volume: Number(item.Volume),
      }))
      .filter((item) => Number.isFinite(item.price));
  }, [stockData]);

  const filteredChartData = useMemo(() => {
    const ranges = {
      "1W": 5,
      "1M": 22,
      "3M": 66,
      "6M": 132,
      "1Y": 264,
      ALL: chartData.length,
    };

    const count = ranges[activeRange] || chartData.length;

    return chartData.slice(-count);
  }, [chartData, activeRange]);

  const latest = chartData[chartData.length - 1];
  const previous = chartData[chartData.length - 2];

  const currentPrice = latest?.price || 0;
  const previousPrice = previous?.price || currentPrice;

  const priceChange = currentPrice - previousPrice;

  const percentChange =
    previousPrice !== 0 ? (priceChange / previousPrice) * 100 : 0;

  const isPositive = priceChange >= 0;

  const dayHigh = latest?.high;
  const dayLow = latest?.low;
  const volume = latest?.volume;

  const handleSearch = (event) => {
    event.preventDefault();

    if (!searchInput.trim()) return;

    fetchStock(searchInput);
    setSearchInput("");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={25} />
          </div>
          <span>Stock<span className="brand-accent">Pulse</span></span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          <a href="#dashboard" className="nav-item active">
            <BarChart3 size={19} />
            <span>Dashboard</span>
          </a>

          <a href="#markets" className="nav-item">
            <TrendingUp size={19} />
            <span>Markets</span>
          </a>

          <a href="#portfolio" className="nav-item">
            <BriefcaseBusiness size={19} />
            <span>Portfolio</span>
          </a>

          <a href="#watchlist" className="nav-item">
            <Wallet size={19} />
            <span>Watchlist</span>
          </a>
        </nav>

        <div className="sidebar-label market-label">MARKET WATCH</div>

        <div className="watchlist">
          {DEFAULT_TICKERS.map((symbol) => (
            <button
              className={`watchlist-item ${
                ticker === symbol ? "selected" : ""
              }`}
              key={symbol}
              onClick={() => fetchStock(symbol)}
            >
              <span className="ticker-dot" />
              <span>{symbol}</span>
              {ticker === symbol && <span className="watch-arrow">→</span>}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">AV</div>
          <div className="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Dashboard</div>
            <h1>Market Overview</h1>
          </div>

          <div className="topbar-actions">
            <div className="market-status">
              <span className="status-dot" />
              Market data
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="top-avatar">AV</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR MARKET COMMAND CENTER</p>
            <h2>Track markets. Understand trends.</h2>
            <p className="welcome-description">
              Monitor your favourite stocks and explore market movements.
            </p>
          </div>

          <form className="search-form" onSubmit={handleSearch}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search ticker (e.g. AAPL)"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search stock ticker"
            />

            {searchInput && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

            <button type="submit" disabled={loading}>
              Search
            </button>
          </form>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-heading">
              <span>Selected stock</span>
              <div className="stat-icon purple">
                <Activity size={19} />
              </div>
            </div>
            <h3>{ticker}</h3>
            <p className="stat-caption">Current ticker</p>
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Latest price</span>
              <div className="stat-icon blue">
                <DollarSign size={19} />
              </div>
            </div>
            <h3>{loading ? "Loading..." : formatPrice(currentPrice)}</h3>
            <p className="stat-caption">Latest available close</p>
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Daily change</span>
              <div className={`stat-icon ${isPositive ? "green" : "red"}`}>
                {isPositive ? (
                  <ArrowUpRight size={19} />
                ) : (
                  <ArrowDownRight size={19} />
                )}
              </div>
            </div>
            <h3 className={isPositive ? "positive" : "negative"}>
              {loading
                ? "Loading..."
                : `${isPositive ? "+" : ""}${percentChange.toFixed(2)}%`}
            </h3>
            <p className="stat-caption">
              {isPositive ? "Price increased" : "Price decreased"} vs previous
              close
            </p>
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Trading volume</span>
              <div className="stat-icon orange">
                <BarChart3 size={19} />
              </div>
            </div>
            <h3>{loading ? "Loading..." : formatNumber(volume)}</h3>
            <p className="stat-caption">Latest reported volume</p>
          </article>
        </section>

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => fetchStock(ticker)}>Retry</button>
          </div>
        )}

        <section className="content-grid">
          <article className="panel chart-panel">
            <div className="panel-header">
              <div>
                <p className="panel-eyebrow">PRICE PERFORMANCE</p>
                <h3>{ticker} Price History</h3>
                <div className="chart-price">
                  {formatPrice(currentPrice)}
                  <span className={isPositive ? "positive" : "negative"}>
                    {isPositive ? "+" : ""}
                    {formatPrice(priceChange)}
                  </span>
                </div>
              </div>

              <button
                className="refresh-button"
                onClick={() => fetchStock(ticker)}
                disabled={loading}
                aria-label="Refresh stock data"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "spinning" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="chart-toolbar">
              <div className="chart-legend">
                <span className="legend-dot" />
                Closing price
              </div>

              <div className="range-selector">
                {["1W", "1M", "3M", "6M", "1Y", "ALL"].map((range) => (
                  <button
                    key={range}
                    className={activeRange === range ? "range-active" : ""}
                    onClick={() => setActiveRange(range)}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            <div className="chart-container">
              {loading ? (
                <div className="chart-message">Loading stock history...</div>
              ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={filteredChartData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="stockGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#8b5cf6"
                          stopOpacity={0.32}
                        />
                        <stop
                          offset="95%"
                          stopColor="#8b5cf6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#292936"
                      strokeDasharray="4 5"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="label"
                      stroke="#77778a"
                      tick={{ fill: "#9292a5", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={25}
                    />

                    <YAxis
                      stroke="#77778a"
                      tick={{ fill: "#9292a5", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={65}
                      domain={["auto", "auto"]}
                      tickFormatter={(value) => `$${value.toFixed(0)}`}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1c1c29",
                        border: "1px solid #39394a",
                        borderRadius: "10px",
                        color: "#ffffff",
                      }}
                      formatter={(value) => [formatPrice(value), "Close"]}
                      labelFormatter={(label) => `Date: ${label}`}
                    />

                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#a78bfa"
                      strokeWidth={2.5}
                      fill="url(#stockGradient)"
                      activeDot={{
                        r: 5,
                        stroke: "#c4b5fd",
                        strokeWidth: 2,
                        fill: "#8b5cf6",
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-message">
                  No chart data available.
                </div>
              )}
            </div>

            <div className="chart-footer">
              <span>
                <Clock size={14} />
                Historical data from your backend
              </span>
              <span>{chartData.length} trading sessions</span>
            </div>
          </article>

          <article className="panel details-panel">
            <div className="panel-header">
              <div>
                <p className="panel-eyebrow">MARKET SNAPSHOT</p>
                <h3>Stock Details</h3>
              </div>
              <Activity size={19} className="muted-icon" />
            </div>

            <div className="detail-stock">
              <div className="stock-symbol">{ticker.slice(0, 2)}</div>
              <div>
                <strong>{ticker}</strong>
                <span>Stock market symbol</span>
              </div>
            </div>

            <div className="detail-row">
              <span>Latest closing price</span>
              <strong>{formatPrice(currentPrice)}</strong>
            </div>

            <div className="detail-row">
              <span>Previous closing price</span>
              <strong>{formatPrice(previousPrice)}</strong>
            </div>

            <div className="detail-row">
              <span>Daily high</span>
              <strong>{formatPrice(dayHigh)}</strong>
            </div>

            <div className="detail-row">
              <span>Daily low</span>
              <strong>{formatPrice(dayLow)}</strong>
            </div>

            <div className="detail-row">
              <span>Trading volume</span>
              <strong>{formatNumber(volume)}</strong>
            </div>

            <div className="detail-row">
              <span>Price movement</span>
              <strong className={isPositive ? "positive" : "negative"}>
                {isPositive ? "+" : ""}
                {percentChange.toFixed(2)}%
              </strong>
            </div>

            <div className="detail-footer">
              <span className="status-dot" />
              Data received from FastAPI
            </div>
          </article>
        </section>

        <section className="panel market-panel" id="markets">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">YOUR WATCHLIST</p>
              <h3>Popular stocks</h3>
            </div>
            <span className="watchlist-count">
              {DEFAULT_TICKERS.length} symbols
            </span>
          </div>

          <div className="popular-stocks">
            {DEFAULT_TICKERS.map((symbol) => (
              <button
                key={symbol}
                className={`popular-stock ${
                  ticker === symbol ? "popular-selected" : ""
                }`}
                onClick={() => fetchStock(symbol)}
              >
                <span className="popular-symbol">{symbol}</span>
                <span className="popular-description">
                  {symbol === "AAPL"
                    ? "Apple"
                    : symbol === "TSLA"
                    ? "Tesla"
                    : symbol === "NVDA"
                    ? "NVIDIA"
                    : "Microsoft"}
                </span>
                {ticker === symbol && (
                  <span className="selected-label">Selected</span>
                )}
              </button>
            ))}
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>StockPulse © 2026</span>
          <span>
            {lastUpdated
              ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
              : "Waiting for market data"}
          </span>
          <span>Market data for educational purposes</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
