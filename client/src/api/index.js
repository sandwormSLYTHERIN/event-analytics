import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  res => res.data,
  err => {
    const message = err.response?.data?.message || err.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

// ── Events ──────────────────────────────────────────────
export const eventsApi = {
  ingest: (event) => api.post('/events', event),
  ingestBatch: (events) => api.post('/events/batch', { events }),
  query: (params) => api.get('/events', { params }),
};

// ── Analytics ────────────────────────────────────────────
export const analyticsApi = {
  byType: (params) => api.get('/analytics/by-type', { params }),
  timeSeries: (params) => api.get('/analytics/timeseries', { params }),
  topPages: (params) => api.get('/analytics/top-pages', { params }),
  devices: (params) => api.get('/analytics/devices', { params }),
  geo: (params) => api.get('/analytics/geo', { params }),
  funnel: (steps, params) => api.post('/analytics/funnel', { steps }, { params }),
};

// ── Metrics ──────────────────────────────────────────────
export const metricsApi = {
  realtime: (window) => api.get('/metrics/realtime', { params: { window } }),
  daily: (date) => api.get('/metrics/daily', { params: { date } }),
  system: () => api.get('/metrics/system'),
};

// ── Health ───────────────────────────────────────────────
export const healthApi = {
  check: () => api.get('/health'),
};

export default api;
