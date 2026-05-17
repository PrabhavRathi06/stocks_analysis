import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StockSnapshot from '../components/StockSnapshot';
import ChartPanel from '../components/ChartPanel';
import { useTheme } from '../context/ThemeContext';

const StockDetailPage = () => {
  const { symbol }   = useParams();
  const navigate     = useNavigate();
  const { isDark }   = useTheme();

  const bg          = isDark ? '#0d1117' : '#f0f4f8';
  const headerBg    = isDark ? '#0d1117' : '#ffffff';
  const textPrimary = isDark ? '#e2e8f0' : '#1e293b';
  const borderClr   = isDark ? '#2d3748' : '#e2e8f0';

  const backBtnStyle = {
    background: 'transparent',
    color: isDark ? '#94a3b8' : '#475569',
    borderColor: borderClr,
  };

  return (
    <div className="stock-detail-page" style={{ background: bg }}>
      <Navbar />

      {/* Back + Title */}
      <div
        className="back-header"
        style={{ background: headerBg, borderColor: borderClr }}
      >
        <button
          className="back-btn"
          style={backBtnStyle}
          onClick={() => navigate('/')}
        >
          ← Back
        </button>
        <h1 className="detail-title" style={{ color: textPrimary }}>
          {symbol} Details
        </h1>
      </div>

      {/* Stock Snapshot — child component, fetches its own data */}
      <StockSnapshot symbol={symbol} />

      {/* Chart Panel — receives symbol as prop */}
      <ChartPanel symbol={symbol} />
    </div>
  );
};

export default StockDetailPage;
