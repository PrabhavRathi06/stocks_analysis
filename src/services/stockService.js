import axios from 'axios';

const BASE = 'https://intradayscreener.com/api';

export const fetchOHL = () => axios.get(`${BASE}/openhighlow/cash`);

export const fetchQuotes = () => axios.get(`${BASE}/allQuotesCompact?isPivots=true`);

export const fetchSnapshot = (symbol) =>
  axios.get(`${BASE}/TechnicalAnaysis/stocksnapshot/${symbol}`);

export const fetchChart = (symbol, interval) =>
  axios.get(`${BASE}/CandlestickAnalysis/chartData/${symbol}/${interval}`);
