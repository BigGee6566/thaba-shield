/**
 * Axios instance with:
 * - baseURL from EXPO_PUBLIC_HUB_URL env var
 * - Bearer token attachment on every request
 * - Automatic refresh on 401, with one retry
 * - Redirect to login on second 401 (token unrecoverable)
 */
import axios from 'axios';

const HUB_URL = process.env.EXPO_PUBLIC_HUB_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: HUB_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Bearer token from Zustand store (skip demo sentinel)
api.interceptors.request.use((config) => {
  const { useAuthStore } = require('../stores/authStore');
  const token = useAuthStore.getState().accessToken;
  if (token && token !== 'demo') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let _refreshing = false;
let _refreshQueue = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    if (_refreshing) {
      return new Promise((resolve, reject) => {
        _refreshQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    _refreshing = true;

    try {
      const { useAuthStore } = require('../stores/authStore');
      const { setTokens } = require('./tokens');
      const { refreshToken } = useAuthStore.getState();

      // No real refresh token (login page or demo mode) — pass the 401 through
      // without clearing auth, so demo mode stays on the dashboard.
      if (!refreshToken || refreshToken === 'demo') {
        _refreshing = false;
        return Promise.reject(error);
      }

      const res = await axios.post(`${HUB_URL}/api/auth/refresh`, {
        refresh_token: refreshToken,
      });

      const { access_token, refresh_token: new_refresh } = res.data;
      useAuthStore.getState().updateTokens({ accessToken: access_token, refreshToken: new_refresh });
      await setTokens({ accessToken: access_token, refreshToken: new_refresh });

      _refreshQueue.forEach((p) => p.resolve(access_token));
      _refreshQueue = [];

      original.headers.Authorization = `Bearer ${access_token}`;
      return api(original);
    } catch (refreshError) {
      _refreshQueue.forEach((p) => p.reject(refreshError));
      _refreshQueue = [];

      // Clear auth and let the auth guard redirect to login
      const { useAuthStore } = require('../stores/authStore');
      const { clearTokens } = require('./tokens');
      useAuthStore.getState().clearAuth();
      await clearTokens();

      return Promise.reject(refreshError);
    } finally {
      _refreshing = false;
    }
  }
);

// ── Typed API calls ────────────────────────────────────────────────────────────

export const authApi = {
  login: (email, password) =>
    api.post('/api/auth/login', { email, password }),
  refresh: (refresh_token) =>
    api.post('/api/auth/refresh', { refresh_token }),
  logout: () => api.post('/api/auth/logout'),
  me: () => api.get('/api/auth/me'),
};

export const eventsApi = {
  list: (params) => api.get('/api/events', { params }),
  summary: () => api.get('/api/events/summary'),
  get: (id) => api.get(`/api/events/${id}`),
};

export const documentsApi = {
  upload: (formData) =>
    api.post('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list: () => api.get('/api/documents'),
  get: (id) => api.get(`/api/documents/${id}`),
  delete: (id) => api.delete(`/api/documents/${id}`),
};

export const devicesApi = {
  list: () => api.get('/api/devices'),
  get: (id) => api.get(`/api/devices/${id}`),
  register: (body) => api.post('/api/devices/register', body),
};

export const usersApi = {
  list: () => api.get('/api/users'),
  create: (body) => api.post('/api/users', body),
  get: (id) => api.get(`/api/users/${id}`),
  update: (id, body) => api.patch(`/api/users/${id}`, body),
  delete: (id) => api.delete(`/api/users/${id}`),
};

export const auditApi = {
  list: (params) => api.get('/api/audit', { params }),
};
