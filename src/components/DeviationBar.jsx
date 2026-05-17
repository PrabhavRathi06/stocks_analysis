// DeviationBar.jsx
// Props: pivots ({ s3, s2, s1, pp, r1, r2, r3 }), ltp (number)
// Renders a visual bar showing where LTP sits between two adjacent pivot levels

const LABELS = ['S3', 'S2', 'S1', 'PP', 'R1', 'R2', 'R3'];

const DeviationBar = ({ pivots, ltp, isDark }) => {
  if (!pivots || ltp == null) return <span style={{ opacity: 0.4 }}>—</span>;

  const { s3, s2, s1, pp, r1, r2, r3 } = pivots;
  const levels = [s3, s2, s1, pp, r1, r2, r3];

  const trackColor = isDark ? '#374151' : '#d1d5db';
  const textColor  = isDark ? '#e2e8f0' : '#1e293b';
  const dotColor   = '#3b82f6';

  // Edge cases
  if (ltp < s3) {
    return (
      <span style={{ fontSize: 11, fontWeight: 600, color: '#ef4444' }}>
        Below S3
      </span>
    );
  }
  if (ltp > r3) {
    return (
      <span style={{ fontSize: 11, fontWeight: 600, color: '#16a34a' }}>
        Above R3
      </span>
    );
  }

  // Find bracketing pair
  let lower = null, upper = null, lowerLabel = '', upperLabel = '';
  for (let i = 0; i < levels.length - 1; i++) {
    if (ltp >= levels[i] && ltp <= levels[i + 1]) {
      lower = levels[i];
      upper = levels[i + 1];
      lowerLabel = LABELS[i];
      upperLabel = LABELS[i + 1];
      break;
    }
  }

  if (lower === null) {
    // Fallback: find closest pair
    for (let i = 0; i < levels.length - 1; i++) {
      if (ltp >= levels[i]) {
        lower = levels[i];
        upper = levels[i + 1];
        lowerLabel = LABELS[i];
        upperLabel = LABELS[i + 1];
      }
    }
  }

  if (lower === null || upper === null) return <span style={{ opacity: 0.4 }}>—</span>;

  const pct = upper === lower ? 50 :
    Math.min(100, Math.max(0, ((ltp - lower) / (upper - lower)) * 100));

  return (
    <div className="deviation-bar-wrap" style={{ color: textColor }}>
      <span className="deviation-label">{lowerLabel}</span>
      <div className="deviation-track" style={{ background: trackColor }}>
        <div
          className="deviation-dot"
          style={{ left: `${pct}%`, background: dotColor }}
        />
      </div>
      <span className="deviation-label">{upperLabel}</span>
    </div>
  );
};

export default DeviationBar;
