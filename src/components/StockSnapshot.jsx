import { useState, useEffect } from 'react';
import { fetchSnapshot } from '../services/stockService';
import { useTheme } from '../context/ThemeContext';

// Stats to display (key from API response, label to show)
const STATS = [
  { key: 'open',             label: 'OPEN',     getValue: (d) => d?.open || d?.rangeIntraday?.open },
  { key: 'high',             label: 'HIGH',     getValue: (d) => d?.high || d?.rangeIntraday?.high },
  { key: 'low',              label: 'LOW',      getValue: (d) => d?.low || d?.rangeIntraday?.low },
  { key: 'close',            label: 'CLOSE',    getValue: (d) => d?.close || d?.rangeIntraday?.close },
  { key: 'volume',           label: 'VOLUME',   getValue: (d) => d?.volume },
  { key: 'volCh',            label: 'VOL CH',   getValue: (d) => d?.volumeIntradayJump },
  { key: 'vwap',             label: 'VWAP',     getValue: (d) => d?.vwap },
  { key: 'mktCap',           label: 'MKT CAP',  getValue: (d) => d?.mktCap },
  { key: 'eps',              label: 'EPS',      getValue: (d) => d?.eps },
  { key: 'peRatio',          label: 'PE RATIO', getValue: (d) => d?.pe },
  { key: 'oiCh',             label: 'OI CH',    getValue: (d) => d?.totalFuturesOi },
  { key: null,               label: null,       getValue: () => null },
];

const fmt = (val) => {
  if (val == null) return '—';
  if (typeof val === 'number') {
    if (Math.abs(val) >= 1e7) return (val / 1e7).toFixed(2) + ' Cr';
    if (Math.abs(val) >= 1e5) return (val / 1e5).toFixed(2) + ' L';
    return val.toFixed ? val.toFixed(2) : val;
  }
  return String(val);
};

const StockSnapshot = ({ symbol }) => {
  const { isDark } = useTheme();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    fetchSnapshot(symbol)
      .then(res => {
        // API may return object directly or wrapped
        const d = res.data;
        setData(Array.isArray(d) ? d[0] : d);
      })
      .catch(err => {
        console.error('Snapshot error:', err);
        setError('Could not load snapshot data.');
      })
      .finally(() => setLoading(false));
  }, [symbol]);

  const bg         = isDark ? '#161b22' : '#f8fafc';
  const textPrimary= isDark ? '#e2e8f0' : '#1e293b';
  const textMuted  = isDark ? '#94a3b8' : '#475569';
  const borderClr  = isDark ? '#2d3748' : '#e2e8f0';

  if (loading) return (
    <div className="snapshot-loading" style={{ color: textMuted }}>
      Loading snapshot…
    </div>
  );
  if (error) return (
    <div className="snapshot-loading" style={{ color: '#ef4444' }}>
      {error}
    </div>
  );

  return (
    <div className="snapshot-section">
      <div className="snapshot-label">Stock Snapshot</div>
      <div
        className="snapshot-grid"
        style={{ borderColor: borderClr, background: bg }}
      >
        {STATS.map((stat, i) => (
          <div
            key={i}
            className="snapshot-cell"
            style={{ borderColor: borderClr, background: bg }}
          >
            {stat.label ? (
              <>
                <div className="snapshot-key" style={{ color: textMuted }}>
                  {stat.label}
                </div>
                <div className="snapshot-val" style={{ color: textPrimary }}>
                  {fmt(stat.getValue(data))}
                </div>
              </>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StockSnapshot;
