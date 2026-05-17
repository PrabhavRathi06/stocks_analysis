import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import StockTable from '../components/StockTable';
import { fetchOHL, fetchQuotes } from '../services/stockService';
import { useTheme } from '../context/ThemeContext';

const ScannerPage = () => {
  const { isDark } = useTheme();
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch both APIs in parallel
        const [ohlRes, quotesRes] = await Promise.all([
          fetchOHL(),
          fetchQuotes(),
        ]);

        const ohlArray    = ohlRes.data    || [];
        const quotesArray = quotesRes.data || [];

        // Build OHL map keyed by symbol for O(1) lookup
        const ohlMap = {};
        ohlArray.forEach(stock => {
          ohlMap[stock.symbol] = stock;
        });

        // Merge: iterate OHL list, attach pivot data from quotesArray
        const quotesMap = {};
        quotesArray.forEach(q => {
          quotesMap[q.symbol] = q;
        });

        const merged = ohlArray.map(stock => ({
          ...stock,
          intradayPivots: quotesMap[stock.symbol]?.intradayPivots || null,
        }));

        setStockData(merged);
      } catch (err) {
        console.error('ScannerPage fetch error:', err);
        setError('Failed to load market data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const bg       = isDark ? '#0d1117' : '#f0f4f8';
  const textMuted= isDark ? '#94a3b8' : '#475569';

  return (
    <div className="page-wrapper" style={{ background: bg }}>
      <Navbar />
      {loading && (
        <div className="center-msg" style={{ color: textMuted }}>
          Fetching live market data…
        </div>
      )}
      {error && (
        <div className="center-msg" style={{ color: '#ef4444' }}>
          {error}
        </div>
      )}
      {!loading && !error && (
        <StockTable stockData={stockData} />
      )}
    </div>
  );
};

export default ScannerPage;
