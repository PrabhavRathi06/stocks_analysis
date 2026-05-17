import { useState, useEffect, useRef } from 'react';
import * as Highcharts from 'highcharts/highstock';
import HighchartsReactWrapper from 'highcharts-react-official';
const HighchartsReact = HighchartsReactWrapper.default || HighchartsReactWrapper;
import { fetchChart } from '../services/stockService';
import { useTheme } from '../context/ThemeContext';

const INTERVALS = [
  { value: '5',     label: '5m'  },
  { value: '15',    label: '15m' },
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
        setChartData(res.data);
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
  const lineColor   = '#3b82f6';
  const areaColor   = isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)';

  // Build Highcharts options from API data
  const buildMainOptions = () => {
    if (!chartData || !chartData.data) return {};

    const ohlcSeries = chartData.data.map(p => [p.x, p.y[0], p.y[1], p.y[2], p.y[3]]);
    const priceSeries = chartData.data.map(p => [p.x, p.y[3]]);

    const commonAxis = {
      gridLineColor: gridColor,
      lineColor: borderClr,
      tickColor: borderClr,
      labels: { style: { color: textMuted } },
    };

    if (chartType === 'candlestick') {
      return {
        chart: { type: 'candlestick', backgroundColor: bg, style: { fontFamily: 'Inter, Segoe UI, sans-serif' }, animation: true },
        title: { text: null },
        rangeSelector: { enabled: false },
        navigator:     { enabled: false },
        scrollbar:     { enabled: false },
        xAxis: { ...commonAxis, type: 'datetime' },
        yAxis: { ...commonAxis, title: { text: null } },
        tooltip: {
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          style: { color: textPrimary },
          borderColor: borderClr,
          formatter: function () {
            const d = Highcharts.dateFormat('%e %b %Y %H:%M', this.x);
            const p = this.points?.[0] || this;
            if (chartType === 'candlestick') {
              return `<b>${d}</b><br/>O: ${p.point?.open ?? p.open}<br/>H: ${p.point?.high ?? p.high}<br/>L: ${p.point?.low ?? p.low}<br/>C: ${p.point?.close ?? p.close}`;
            }
            return `<b>${d}</b><br/>Price: ${p.y}`;
          },
          shared: true,
        },
        legend: { enabled: false },
        credits: { enabled: false },
        series: [{
          name: symbol,
          type: 'candlestick',
          data: ohlcSeries,
          color: '#ef4444',
          upColor: '#16a34a',
          lineColor: '#ef4444',
          upLineColor: '#16a34a',
          tooltip: { valueDecimals: 2 },
        }],
      };
    }

    // Area chart
    return {
      chart: { type: 'area', backgroundColor: bg, style: { fontFamily: 'Inter, Segoe UI, sans-serif' }, animation: true },
      title: { text: null },
      rangeSelector: { enabled: false },
      navigator:     { enabled: false },
      scrollbar:     { enabled: false },
      xAxis: { ...commonAxis, type: 'datetime' },
      yAxis: { ...commonAxis, title: { text: null } },
      tooltip: {
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        style: { color: textPrimary },
        borderColor: borderClr,
        formatter: function () {
          const d = Highcharts.dateFormat('%e %b %Y %H:%M', this.x);
          return `<b>${d}</b><br/>Price: <b>${this.y?.toFixed(2)}</b>`;
        },
      },
      legend: { enabled: false },
      credits: { enabled: false },
      series: [{
        name: symbol,
        type: 'area',
        data: priceSeries,
        color: lineColor,
        fillColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, areaColor],
            [1, 'rgba(59,130,246,0)'],
          ],
        },
        lineWidth: 2,
        marker: { enabled: false },
        tooltip: { valueDecimals: 2 },
      }],
    };
  };

  const buildBarOptions = () => {
    if (!chartData || !chartData.volume) return {};
    
    const volSeries = chartData.volume.map(p => [p.x, p.y]);

    const commonAxis = {
      gridLineColor: gridColor,
      lineColor: borderClr,
      tickColor: borderClr,
      labels: { style: { color: textMuted } },
    };

    return {
      chart: { type: 'column', backgroundColor: bg, height: 120, style: { fontFamily: 'Inter, Segoe UI, sans-serif' }, marginTop: 0, animation: false },
      title:         { text: null },
      rangeSelector: { enabled: false },
      navigator:     { enabled: false },
      scrollbar:     { enabled: false },
      xAxis: { ...commonAxis, type: 'datetime', labels: { enabled: false } },
      yAxis: {
        ...commonAxis,
        title: { text: 'Vol', style: { color: textMuted }, margin: 0 },
        labels: { formatter: function () { return this.value >= 1e6 ? (this.value / 1e6).toFixed(1) + 'M' : this.value; }, style: { color: textMuted, fontSize: '9px' } },
      },
      tooltip: {
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        style: { color: textPrimary },
        borderColor: borderClr,
        formatter: function () {
          const d = Highcharts.dateFormat('%e %b %H:%M', this.x);
          return `<b>${d}</b><br/>Vol: ${this.y?.toLocaleString()}`;
        },
      },
      legend:  { enabled: false },
      credits: { enabled: false },
      series: [{
        name: 'Volume',
        type: 'column',
        data: volSeries,
        color: '#4b5563',
        borderWidth: 0,
      }],
    };
  };

  const btnBase = {
    borderColor: borderClr,
    color: textPrimary,
    background: bg2,
  };
  const btnActive = {
    background: '#1d4ed8',
    color: '#fff',
    borderColor: '#1d4ed8',
  };

  return (
    <div className="chart-section" style={{ background: bg }}>
      {/* Controls */}
      <div className="chart-controls">
        <div className="chart-type-btns">
          <button
            className="ctrl-btn"
            style={chartType === 'area' ? btnActive : btnBase}
            onClick={() => setChartType('area')}
          >
            Area
          </button>
          <button
            className="ctrl-btn"
            style={chartType === 'candlestick' ? btnActive : btnBase}
            onClick={() => setChartType('candlestick')}
          >
            Candlestick
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="interval-label" style={{ color: textMuted }}>Interval:</span>
          <div className="interval-btns">
            {INTERVALS.map(iv => (
              <button
                key={iv.value}
                className="ctrl-btn"
                style={interval === iv.value ? btnActive : btnBase}
                onClick={() => setInterval(iv.value)}
              >
                {iv.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      {loading && (
        <div className="center-msg" style={{ color: textMuted }}>
          Loading chart…
        </div>
      )}
      {error && (
        <div className="center-msg" style={{ color: '#ef4444' }}>{error}</div>
      )}
      {!loading && !error && chartData && chartData.data ? (
        <>
          <div
            style={{
              border: `1px solid ${borderClr}`,
              borderRadius: 8,
              overflow: 'hidden',
              marginBottom: 8,
            }}
          >
            <HighchartsReact
              highcharts={Highcharts}
              options={buildMainOptions()}
            />
          </div>
          <div
            style={{
              border: `1px solid ${borderClr}`,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            <HighchartsReact
              highcharts={Highcharts}
              options={buildBarOptions()}
            />
          </div>
        </>
      ) : (
        !loading && !error && (
          <div className="center-msg" style={{ color: textMuted }}>
            No chart data available for this interval.
          </div>
        )
      )}
    </div>
  );
};

export default ChartPanel;
