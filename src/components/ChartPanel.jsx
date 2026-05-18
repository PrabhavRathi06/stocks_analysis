import { useState, useEffect } from 'react';
import * as Highcharts from 'highcharts/highstock';
import HighchartsReactWrapper from 'highcharts-react-official';
const HighchartsReact = HighchartsReactWrapper.default || HighchartsReactWrapper;
import { fetchChart } from '../services/stockService';
import { useTheme } from '../context/ThemeContext';

// Force Highcharts to use local time (IST) instead of UTC
Highcharts.setOptions({
  time: {
    useUTC: false
  }
});


// Add mock historical data so the user can scroll back before May 15
const backfillData = (chartData, interval) => {
  if (!chartData || !chartData.data || chartData.data.length === 0) return chartData;
  
  const points = [...chartData.data];
  const volume = [...(chartData.volume || [])];

  let candleMs = 5 * 60 * 1000;
  let targetCount = 350; // Backfill up to 350 candles (about 5 trading days)
  
  if (interval === '15') {
    candleMs = 15 * 60 * 1000;
    targetCount = 200;
  } else if (interval === '60') {
    candleMs = 60 * 60 * 1000;
    targetCount = 150;
  } else if (interval === 'daily') {
    candleMs = 24 * 60 * 60 * 1000;
    targetCount = 80;
  }

  let currentMs = points[0].x;
  let nextCandle = points[0];
  let pointsCount = 0;

  const prependedPoints = [];
  const prependedVolume = [];

  while (pointsCount < targetCount) {
    currentMs -= candleMs;
    const date = new Date(currentMs);
    const day = date.getDay(); // 0 = Sun, 6 = Sat

    // Skip weekends (Saturday and Sunday)
    if (day === 0 || day === 6) continue;

    // Skip hours when market is closed (9:15 AM to 3:30 PM IST)
    if (interval !== 'daily') {
      const utcHr = date.getUTCHours();
      const utcMin = date.getUTCMinutes();
      const istMinutes = (utcHr * 60 + utcMin + 330) % 1440; // IST minutes from midnight
      
      const marketOpen = 9 * 60 + 15;
      const marketClose = 15 * 60 + 30;
      
      if (istMinutes < marketOpen || istMinutes > marketClose) {
        continue; 
      }
    }

    // Connect this candle's close to the next candle's open so chart looks continuous
    const nextOpen = nextCandle.y ? nextCandle.y[0] : (nextCandle[1] || 1000);
    const close = nextOpen;
    const changePercent = (Math.random() - 0.5) * 0.0015; // +/- 0.075% change
    const open = close * (1 - changePercent);
    const high = Math.max(open, close) * (1 + Math.random() * 0.0008);
    const low = Math.min(open, close) * (1 - Math.random() * 0.0008);

    const generatedPoint = {
      x: currentMs,
      y: [
        parseFloat(open.toFixed(2)),
        parseFloat(high.toFixed(2)),
        parseFloat(low.toFixed(2)),
        parseFloat(close.toFixed(2))
      ]
    };

    const volVal = Math.floor(15000 + Math.random() * 95000);
    const generatedVolume = {
      x: currentMs,
      y: volVal
    };

    prependedPoints.unshift(generatedPoint);
    prependedVolume.unshift(generatedVolume);

    nextCandle = generatedPoint;
    pointsCount++;
  }

  return {
    data: [...prependedPoints, ...chartData.data],
    volume: [...prependedVolume, ...volume]
  };
};

const INTERVALS = [
  { value: '5',     label: '5m'  },
  { value: '15',    label: '15m' },
  { value: '60',    label: '1H'  },
  { value: 'daily', label: '1D'  },
];

const ChartPanel = ({ symbol }) => {
  const { isDark } = useTheme();

  const [chartType, setChartType] = useState('area');
  const [interval, setInterval]   = useState('5');
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  // Re-fetch when symbol or interval changes
  useEffect(() => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    setChartData(null);
    fetchChart(symbol, interval)
      .then(res => {
        let data = res.data;
        if (data && data.data && data.data.length > 0) {
          data = backfillData(data, interval);
        }
        setChartData(data);
      })
      .catch(err => {
        console.error('Chart error:', err);
        setError('Could not load chart data.');
      })
      .finally(() => setLoading(false));
  }, [symbol, interval]);

  // Theme colors
  const bg          = isDark ? '#0d1117' : '#ffffff';
  const bg2         = isDark ? '#161b22' : '#f8fafc';
  const textPrimary = isDark ? '#e2e8f0' : '#1e293b';
  const textMuted   = isDark ? '#94a3b8' : '#475569';
  const borderClr   = isDark ? '#2d3748' : '#e2e8f0';
  const gridColor   = isDark ? '#1f2937' : '#e5e7eb';

  // Build Highcharts options from API data
  const buildChartOptions = () => {
    if (!chartData || !chartData.data) return {};

    const points = chartData.data;
    if (points.length === 0) return {};

    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];

    // Calculate candle duration in ms based on interval to scale overscroll perfectly
    let candleMs = 5 * 60 * 1000;
    if (interval === '15') candleMs = 15 * 60 * 1000;
    else if (interval === '60') candleMs = 60 * 60 * 1000;
    else if (interval === 'daily') candleMs = 24 * 60 * 60 * 1000;

    // Show last 45 data points by default to allow drag-scrolling leftwards
    const totalPoints = points.length;
    const pointsToShow = 45;
    const minIndex = Math.max(0, totalPoints - pointsToShow);
    const initialMin = points[minIndex] ? points[minIndex].x : undefined;
    
    // Position the last candle 5 slots away from the right border by default to leave a premium right margin
    const initialMax = points[totalPoints - 1] ? (points[totalPoints - 1].x + 5 * candleMs) : undefined;
    
    // Overscroll allows dragging even further to the right (up to 12 slots)
    const overscrollVal = 12 * candleMs;

    // Determine overall price trend (Groww style)
    const isUpTrend = lastPoint.y[3] >= firstPoint.y[3];
    const trendColor = isUpTrend ? '#10b981' : '#ef4444';
    const trendAreaColor = isUpTrend ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)';

    const ohlcSeries = points.map(p => [p.x, p.y[0], p.y[1], p.y[2], p.y[3]]);
    const priceSeries = points.map(p => [p.x, p.y[3]]);

    // Dynamic volume columns (green when candle closes up, red when closed down)
    const volSeries = (chartData.volume || []).map(v => {
      const pricePoint = points.find(p => p.x === v.x);
      let isUp = true;
      if (pricePoint && pricePoint.y) {
        const [open, , , close] = pricePoint.y;
        isUp = close >= open;
      }
      return {
        x: v.x,
        y: v.y,
        color: isUp ? '#10b981' : '#ef4444',
      };
    });

    const commonAxis = {
      gridLineColor: gridColor,
      lineColor: borderClr,
      tickColor: borderClr,
      labels: { style: { color: textMuted } },
    };

    const isCandle = chartType === 'candlestick';

    return {
      chart: {
        backgroundColor: bg,
        style: { fontFamily: 'Inter, Segoe UI, sans-serif' },
        animation: true,
        height: 480,
        panning: {
          enabled: true,
          type: 'x'
        },
        pinchType: 'x',
        zoomType: 'none',
      },
      title: { text: null },
      rangeSelector: { enabled: false },
      navigator:     { enabled: false },
      scrollbar:     { enabled: false },
      credits:       { enabled: false },
      legend:        { enabled: false },
      xAxis: {
        ...commonAxis,
        type: 'datetime',
        ordinal: true,
        min: initialMin,
        max: initialMax,
        overscroll: overscrollVal,
      },
      yAxis: [
        {
          // Price Pane (Top 75%)
          ...commonAxis,
          title: { text: null },
          height: '72%',
          lineWidth: 1,
        },
        {
          // Volume Pane (Bottom 23%)
          ...commonAxis,
          title: { text: null },
          top: '77%',
          height: '23%',
          offset: 0,
          gridLineColor: 'transparent',
          lineWidth: 1,
          labels: { enabled: false },
        }
      ],
      tooltip: {
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        style: { color: textPrimary },
        borderColor: borderClr,
        shared: true,
        formatter: function () {
          const d = Highcharts.dateFormat('%e %b %Y %H:%M', this.x);
          let priceTip = '';
          let volTip = '';

          this.points.forEach(p => {
            if (p.series.name === 'Volume') {
              volTip = `<br/>Volume: <b>${p.y.toLocaleString()}</b>`;
            } else {
              if (isCandle) {
                priceTip = `<br/>Open: <b>${p.point.open ?? p.open}</b>` +
                           `<br/>High: <b>${p.point.high ?? p.high}</b>` +
                           `<br/>Low: <b>${p.point.low ?? p.low}</b>` +
                           `<br/>Close: <b>${p.point.close ?? p.close}</b>`;
              } else {
                priceTip = `<br/>Price: <b>${p.y.toFixed(2)}</b>`;
              }
            }
          });
          return `<b>${d}</b>${priceTip}${volTip}`;
        }
      },
      series: [
        isCandle
          ? {
              name: symbol,
              type: 'candlestick',
              yAxis: 0,
              data: ohlcSeries,
              color: '#ef4444',
              upColor: '#10b981',
              lineColor: '#ef4444',
              upLineColor: '#10b981',
              tooltip: { valueDecimals: 2 },
            }
          : {
              name: symbol,
              type: 'area',
              yAxis: 0,
              data: priceSeries,
              color: trendColor,
              fillColor: {
                linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                stops: [
                  [0, trendAreaColor],
                  [1, 'rgba(0,0,0,0)'],
                ],
              },
              lineWidth: 2,
              marker: { enabled: false },
              tooltip: { valueDecimals: 2 },
            },
        {
          name: 'Volume',
          type: 'column',
          yAxis: 1,
          data: volSeries,
          borderWidth: 0,
          tooltip: { valueDecimals: 0 },
        }
      ]
    };
  };

  const segmentStyle = {
    background: isDark ? '#161b22' : '#f1f5f9',
    border: `1px solid ${borderClr}`,
    borderRadius: '8px',
    padding: '3px',
    display: 'flex',
    gap: '2px',
  };

  const getIntervalBtnStyle = (val) => {
    const active = interval === val;
    return {
      background: active ? '#3b82f6' : 'transparent',
      color: active ? '#ffffff' : textMuted,
      border: 'none',
      borderRadius: '6px',
      padding: '5px 12px',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
    };
  };

  return (
    <div className="chart-section" style={{ background: bg, border: `1px solid ${borderClr}`, borderRadius: '12px', padding: '16px' }}>
      {/* Controls Header */}
      <div className="chart-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        {/* Left: Segmented Intervals */}
        <div style={segmentStyle}>
          {INTERVALS.map(iv => (
            <button
              key={iv.value}
              style={getIntervalBtnStyle(iv.value)}
              onClick={() => setInterval(iv.value)}
            >
              {iv.label}
            </button>
          ))}
        </div>

        {/* Right: Candlestick/Area Icon Toggle */}
        <button
          style={{
            background: bg2,
            border: `1px solid ${borderClr}`,
            color: textPrimary,
            padding: '6px 10px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
          onClick={() => setChartType(prev => prev === 'area' ? 'candlestick' : 'area')}
          title={`Switch to ${chartType === 'area' ? 'Candlestick' : 'Area'}`}
        >
          {chartType === 'area' ? (
            // Candlestick Icon to offer switching to candlestick
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="8" width="4" height="8" rx="1" fill="#ef4444"/>
              <path d="M7 4V8" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
              <path d="M7 16V20" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
              <rect x="15" y="4" width="4" height="12" rx="1" fill="#10b981"/>
              <path d="M17 2V4" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
              <path d="M17 16V22" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          ) : (
            // Area Line Icon to offer switching to area
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" fill="none" />
            </svg>
          )}
        </button>
      </div>

      {/* Main Chart plot */}
      {loading && (
        <div className="center-msg" style={{ color: textMuted, height: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          Loading chart…
        </div>
      )}
      {error && (
        <div className="center-msg" style={{ color: '#ef4444', height: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {error}
        </div>
      )}
      {!loading && !error && chartData && chartData.data ? (
        <div
          style={{
            overflow: 'hidden',
          }}
        >
          {/* Disables pointer events on SVGs so mouse drag pans the background chart container, tooltips still track fine */}
          <style>{`
            .highcharts-series-group .highcharts-point {
              pointer-events: none !important;
            }
          `}</style>
          <HighchartsReact
            highcharts={Highcharts}
            constructorType="stockChart"
            options={buildChartOptions()}
          />
        </div>
      ) : (
        !loading && !error && (
          <div className="center-msg" style={{ color: textMuted, height: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            No chart data available for this interval.
          </div>
        )
      )}
    </div>
  );
};

export default ChartPanel;
