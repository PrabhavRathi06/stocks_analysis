// RangeBar.jsx
// Props: low, high, ltp (numbers)
// Renders: LOW ——●—— HIGH  with the dot at the correct position

const RangeBar = ({ low, high, ltp, isDark }) => {
  if (low == null || high == null || ltp == null)
    return <span style={{ opacity: 0.4 }}>—</span>;

  const range = high - low;
  const pct = range === 0 ? 50 :
    Math.min(100, Math.max(0, ((ltp - low) / range) * 100));

  const trackColor = isDark ? '#374151' : '#d1d5db';
  const textColor  = isDark ? '#94a3b8' : '#475569';
  const dotColor   = '#3b82f6';

  return (
    <div className="range-bar-wrap">
      <div className="range-bar-row">
        <span style={{ fontSize: 11, color: textColor, minWidth: 46, textAlign: 'right' }}>
          {low.toFixed(1)}
        </span>
        <div className="range-track" style={{ background: trackColor }}>
          <div
            className="range-dot"
            style={{ left: `${pct}%`, background: dotColor }}
          />
        </div>
        <span style={{ fontSize: 11, color: textColor, minWidth: 46 }}>
          {high.toFixed(1)}
        </span>
      </div>
    </div>
  );
};

export default RangeBar;
