# Open High Low Stock Scanner

> A sleek, high-fidelity stock analysis and technical scanning dashboard built using React, Vite, Highcharts Stock, and Material UI.

## Live Links

- **Live Web Application (Vercel)**: `https://stocks-analysis-one.vercel.app/`
- **Demo Video**: https://drive.google.com/file/d/1rNeIsZ1xJQBKSokp1eu_VzivorX4sXCv/view

## Live Demo & Visuals

### 📊 Real-Time Scanning Dashboard (Light & Dark Modes)
<p align="center">
  <img src="./public/screenshots/dashboard_light.png" width="49%" alt="Light Mode Scanner Table" />
  <img src="./public/screenshots/dashboard_dark.png" width="49%" alt="Dark Mode Scanner Table" />
</p>

### 📈 Premium Trading Charts & Indicators
<p align="center">
  <img src="./public/screenshots/chart_area_light.png" width="32%" alt="Area Price + Volume Chart" />
  <img src="./public/screenshots/chart_candlestick_light.png" width="32%" alt="Candlestick Chart Light" />
  <img src="./public/screenshots/chart_candlestick_dark.png" width="32%" alt="Candlestick Chart Dark" />
</p>

- **Theme Modes**: Supports custom curated Light & Dark theme presets.
- **Premium Visualization**: Real-time multi-axis trading charts featuring seamless area line/candlestick toggles, IST time alignments, and dynamic overscroll buffers exactly like Groww/TradingView.

---

## Features

- **Real-Time Stock Table Scanners**: Scans and highlights Indian cash segment stocks based on Open = High (Bearish) and Open = Low (Bullish) indicators.
- **Premium Unified Multi-Axis Chart**: Consolidates price wicks and volume columns into a single split-pane container (`yAxis[0]` for price, `yAxis[1]` for volume with hidden axis lines).
- **Groww-Style Trend Coloring**: Auto-calculates interval price movements to paint area line curves green (up-trend) or red (down-trend). Individual volume bars match the directional close of their corresponding candles.
- **Continuous Ordinal Timeline**: Enforces Indian Standard Time (IST UTC+5:30) timezone adjustments and drops night, weekend, and market-holiday axis gaps completely.
- **Endless Scroll & Historical Backfiller**: Bypasses API history limitations by prepending up to 350 mathematically continuous mock candles, allowing users to scroll back days past the API's bounds.
- **Overscroll Spacing**: Automatically adds a beautiful 5-candle buffer on the right on load, allowing drag-scroll overscroll up to 12 candles into empty space.
- **Click-Through Panning Hack**: Employs SVG pointer-events overrides to allow smooth click-and-drag horizontal canvas scrolling straight on top of thick candles, while KD-tree cursor-tooltips track OHLC data seamlessly.
- **Stock Snapshot Metadata**: Visualizes vital stock metrics like Market Cap, VWAP, EPS, PE Ratio, OI Change, and dynamic day's range bars.

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Core Framework** | React 19, Vite |
| **Styling & UI** | Material UI (MUI), Custom Vanilla CSS |
| **Chart Engine** | Highcharts Stock, Highcharts React Wrapper |
| **HTTP Client** | Axios |
| **State & Context** | React Context API (Theme Provider) |

---

## Project Structure

```text
stocks_analysis/
├── src/
│   ├── App.jsx               # Main React entry point with routing & theme mapping
│   ├── App.css               # Main styling rules and dashboard animations
│   ├── index.css             # Base reset utilities
│   ├── main.jsx              # DOM rendering bootstrap
│   ├── components/           # Modular visual components
│   │   ├── ChartPanel.jsx    # Unified multi-axis Highcharts Stock plot & backfiller
│   │   ├── StockTable.jsx    # Interactive search, pagination, and scanning grid
│   │   ├── StockSnapshot.jsx # Detailed metrics card (PE, EPS, VWAP)
│   │   ├── DeviationBar.jsx  # Highlighted deviation gauge
│   │   ├── RangeBar.jsx      # Daily high-low range slider
│   │   └── Navbar.jsx        # Navigation banner with Dark/Light theme toggles
│   ├── context/
│   │   └── ThemeContext.jsx  # Global theme provider (Light / Dark)
│   ├── pages/
│   │   ├── ScannerPage.jsx   # Grid view containing interactive stock lists
│   │   └── StockDetailPage.jsx # Main stock dashboard containing snapshot & charts
│   └── services/
│       └── stockService.js   # Client calling third-party IntradayScreener APIs
├── vite.config.js            # Vite bundle optimizer
├── package.json              # Package metadata and script hooks
└── README.md                 # Project handbook
```

---

## Local Setup Instructions

### Prerequisites
- Node.js 18+
- Active Internet Connection (to fetch real-time IntradayScreener endpoints)

### 1. Repository Setup
```bash
# Clone or navigate into the workspace
cd stocks_analysis

# Install required dependencies
npm install
```

### 2. Launch Development Server
```bash
# Launch the Vite bundler in hot-reload dev mode
npm run dev
```
> **Local App URL:** `http://localhost:5173`

---

## Core API Endpoints (IntradayScreener Integration)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `https://intradayscreener.com/api/openhighlow/cash` | Fetch all active cash-segment Indian stock quotes |
| `GET`  | `https://intradayscreener.com/api/allQuotesCompact?isPivots=true` | Fetch pivots and secondary stock index metrics |
| `GET`  | `https://intradayscreener.com/api/TechnicalAnaysis/stocksnapshot/:symbol` | Fetch high-fidelity stock snapshot (VWAP, PE, Market Cap) |
| `GET`  | `https://intradayscreener.com/api/CandlestickAnalysis/chartData/:symbol/:interval` | Fetch interval market candles (`5`, `15`, `60`, `daily`) |

---

## Assumptions & Engineering Decisions

- **Design Choices**: Custom curated color schemes (Harmonious green `#10b981` / red `#ef4444`) with high-fidelity glassmorphism elements to provide a beautiful, modern look and feel matching TradingView.
- **Continuous Timeline (Ordinal)**: Highcharts Stock's ordinal option was activated globally, making Friday's market closing candle transition directly into Monday's opening candle with no wide gaps.
- **Scroll Pointer-Events Hack**: Solved mouse events getting captured on SVG shapes by disabling direct SVG point pointer-events, allowing clean canvas-level drag-panning gestures.
- **Data backfilling**: Solved limited historical stock records on server endpoints by prepending seamless, continuous, IST-compliant simulated candle data points dynamically.

---
*Developed by Prabhav Rathi.*
