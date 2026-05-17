import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import DeviationBar from './DeviationBar';
import RangeBar from './RangeBar';

// Column definitions
const COLUMNS = [
  { key: 'symbol',            label: 'SYMBOL',          tip: 'Stock Symbol',                          sortable: false },
  { key: 'ltp',               label: 'LTP',             tip: 'Last Traded Price',                     sortable: true  },
  { key: 'stockMomentumRank', label: 'MOMENTUM',        tip: 'Momentum & Outperformance Rank',        sortable: true  },
  { key: 'open',              label: 'OPEN',            tip: 'Opening Price of the Day',              sortable: true  },
  { key: 'pivots',            label: 'DEV FROM PIVOTS', tip: 'Deviation from Pivot Support/Resistance Levels', sortable: false },
  { key: 'high',              label: "TODAY'S RANGE",   tip: "Today's Low to High Range with LTP",   sortable: true  },
  { key: 'openHighLowSignal', label: 'OHL',             tip: 'Open High Low Signal',                  sortable: true  },
];

// Badge color palette (deterministic from symbol)
const BADGE_COLORS = [
  '#7c3aed','#1d4ed8','#0369a1','#0f766e',
  '#15803d','#92400e','#9f1239','#6d28d9',
];
const getBadgeColor = (str = '') => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return BADGE_COLORS[Math.abs(hash) % BADGE_COLORS.length];
};

// Scan badge color map
const SCAN_COLORS = {
  'PRB':    { bg: '#7f1d1d', text: '#fca5a5' },
  'O=H':    { bg: '#14532d', text: '#86efac' },
  'O=L':    { bg: '#1e3a5f', text: '#93c5fd' },
  '5D':     { bg: '#312e81', text: '#c7d2fe' },
  '10D':    { bg: '#4c1d95', text: '#ddd6fe' },
  '20D':    { bg: '#4a044e', text: '#f0abfc' },
  '30D':    { bg: '#713f12', text: '#fde68a' },
  '90D':    { bg: '#052e16', text: '#86efac' },
  'EMA20':  { bg: '#1e3a5f', text: '#7dd3fc' },
  'DMA50':  { bg: '#0c4a6e', text: '#67e8f9' },
  'DMA100': { bg: '#083344', text: '#a5f3fc' },
  'DMA200': { bg: '#0a2722', text: '#5eead4' },
  'VolBo':  { bg: '#451a03', text: '#fdba74' },
  'St1D':   { bg: '#1c1917', text: '#d6d3d1' },
};
const getDefaultScanColor = () => ({ bg: '#1f2937', text: '#9ca3af' });

// Tooltip component for column headers
const HeaderTooltip = ({ tip, isDark }) => {
  const [show, setShow] = useState(false);
  return (
    <span
      className="info-icon"
      style={{
        background: isDark ? '#374151' : '#e5e7eb',
        color: isDark ? '#9ca3af' : '#4b5563',
      }}
      title={tip}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      i
    </span>
  );
};

const StockTable = ({ stockData }) => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [sortField, setSortField]     = useState('');
  const [sortDir, setSortDir]         = useState('asc');
  const [page, setPage]               = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Colors based on theme
  const bg         = isDark ? '#0d1117' : '#ffffff';
  const bg2        = isDark ? '#161b22' : '#f8fafc';
  const headerBg   = isDark ? '#1e3a5f' : '#1e3a5f';
  const headerText = '#ffffff';
  const textPrimary= isDark ? '#e2e8f0' : '#1e293b';
  const textMuted  = isDark ? '#94a3b8' : '#475569';
  const borderClr  = isDark ? '#2d3748' : '#e2e8f0';
  const hoverBg    = isDark ? '#1f2937' : '#f1f5f9';

  // ── Sorting ──
  const handleSort = (key) => {
    if (!COLUMNS.find(c => c.key === key)?.sortable) return;
    if (sortField === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortedData = [...stockData].sort((a, b) => {
    if (!sortField) return 0;
    let av = a[sortField], bv = b[sortField];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  // ── Pagination ──
  const total      = sortedData.length;
  const totalPages = Math.ceil(total / rowsPerPage);
  const startIdx   = (page - 1) * rowsPerPage;
  const pagedData  = sortedData.slice(startIdx, startIdx + rowsPerPage);

  const handleRowsChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      {/* ── Pagination Bar ── */}
      <div
        className="pagination-bar"
        style={{
          background: bg2,
          color: textMuted,
          borderColor: borderClr,
        }}
      >
        <span>Items per page:</span>
        <select
          value={rowsPerPage}
          onChange={handleRowsChange}
          style={{
            background: bg,
            color: textPrimary,
            borderColor: borderClr,
          }}
        >
          {[10, 20, 50, 100].map(n => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <span>
          {total === 0 ? '0' : startIdx + 1}–{Math.min(startIdx + rowsPerPage, total)} of {total}
        </span>
        <button
          onClick={() => setPage(p => p - 1)}
          disabled={page <= 1}
          style={{ background: bg, color: textPrimary, borderColor: borderClr }}
        >
          &lt;
        </button>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={page >= totalPages}
          style={{ background: bg, color: textPrimary, borderColor: borderClr }}
        >
          &gt;
        </button>
      </div>

      {/* ── Table ── */}
      <div className="table-scroll-wrapper">
        <table className="scanner-table">
          {/* ── Header ── */}
          <thead>
            <tr>
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  style={{
                    background: headerBg,
                    color: headerText,
                    borderBottom: `2px solid ${borderClr}`,
                  }}
                >
                  <div className="col-header-inner">
                    {col.label}
                    <HeaderTooltip tip={col.tip} isDark={isDark} />
                    {col.sortable && sortField === col.key && (
                      <span className="sort-arrow">
                        {sortDir === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* ── Body ── */}
          <tbody>
            {pagedData.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  style={{ textAlign: 'center', padding: 40, color: textMuted }}
                >
                  Loading data…
                </td>
              </tr>
            )}
            {pagedData.map((row, idx) => {
              const isPos  = row.pctChange >= 0;
              const scans  = row.allScans?.intradayScans || [];
              const badgeBg = getBadgeColor(row.symbol);

              return (
                <tr
                  key={row.symbol + idx}
                  onClick={() => navigate(`/stock/${row.symbol}`)}
                  style={{
                    background: idx % 2 === 0 ? bg : bg2,
                    color: textPrimary,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = hoverBg)}
                  onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 0 ? bg : bg2)}
                >
                  {/* SYMBOL */}
                  <td style={{ borderColor: borderClr }}>
                    <div className="symbol-cell">
                      <div className="symbol-badge" style={{ background: badgeBg }}>
                        {row.symbol.charAt(0)}
                      </div>
                      <div className="symbol-info">
                        <span className="symbol-name" style={{ color: '#38bdf8' }}>
                          {row.symbol}
                        </span>
                        <div className="scan-badges">
                          {scans.slice(0, 6).map((s, i) => {
                            const sc = SCAN_COLORS[s.scanShortcode] || getDefaultScanColor();
                            return (
                              <span
                                key={i}
                                className="scan-badge"
                                style={{ background: sc.bg, color: sc.text }}
                                title={s.scanName || s.scanShortcode}
                              >
                                {s.scanShortcode}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* LTP */}
                  <td style={{ borderColor: borderClr }}>
                    <div className="ltp-cell">
                      <span className={`ltp-value ${isPos ? 'positive' : 'negative'}`}>
                        {row.ltp?.toFixed(2)}
                      </span>
                      <span
                        className="ltp-change"
                        style={{ color: isPos ? '#16a34a' : '#dc2626' }}
                      >
                        {isPos ? '▲' : '▼'} {Math.abs(row.change)?.toFixed(2)}{' '}
                        ({isPos ? '+' : ''}{row.pctChange?.toFixed(2)}%)
                      </span>
                    </div>
                  </td>

                  {/* MOMENTUM */}
                  <td style={{ borderColor: borderClr }}>
                    <div className="momentum-cell" style={{ color: textMuted }}>
                      <span>{row.stockMomentumRank ?? '—'}</span>
                      <span>{row.stockOutperformanceRank ?? '—'}</span>
                    </div>
                  </td>

                  {/* OPEN */}
                  <td style={{ borderColor: borderClr, fontWeight: 500 }}>
                    {row.open?.toFixed(2)}
                  </td>

                  {/* DEV FROM PIVOTS */}
                  <td style={{ borderColor: borderClr }}>
                    <DeviationBar
                      pivots={row.intradayPivots}
                      ltp={row.ltp}
                      isDark={isDark}
                    />
                  </td>

                  {/* TODAY'S RANGE */}
                  <td style={{ borderColor: borderClr }}>
                    <RangeBar
                      low={row.low}
                      high={row.high}
                      ltp={row.ltp}
                      isDark={isDark}
                    />
                  </td>

                  {/* OHL */}
                  <td style={{ borderColor: borderClr }}>
                    {row.openHighLowSignal === 'Open=High' ? (
                      <div className="ohl-badge open-high">
                        <span>↑</span>
                        <span>Open+High</span>
                      </div>
                    ) : (
                      <div className="ohl-badge open-low">
                        <span>↓</span>
                        <span>Open+Low</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockTable;
