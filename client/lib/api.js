/**
 * Axios instance with:
 * - baseURL from EXPO_PUBLIC_HUB_URL env var
 * - Bearer token attachment on every request
 * - Automatic refresh on 401, with one retry
 * - Auth cleared on unrecoverable 401 (route guards then redirect to login)
 *
 * The typed helpers below return response *data* directly (already unwrapped).
 */
import axios from 'axios';

const HUB_URL = process.env.EXPO_PUBLIC_HUB_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: HUB_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Bearer token from Zustand store
api.interceptors.request.use((config) => {
  const { useAuthStore } = require('../stores/authStore');
  const token = useAuthStore.getState().accessToken;
  if (token) {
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

      if (!refreshToken) {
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

      // Clear auth and let the route guards redirect to login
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

// ── Typed API calls (return parsed response data, not the axios response) ─────

const data = (promise) => promise.then((res) => res.data);

export const authApi = {
  login: (email, password) =>
    data(api.post('/api/auth/login', { email, password })),
  refresh: (refresh_token) =>
    data(api.post('/api/auth/refresh', { refresh_token })),
  // Hub revokes the refresh token's JTI; it requires the token in the body.
  logout: (refresh_token) => api.post('/api/auth/logout', { refresh_token }),
  me: () => data(api.get('/api/auth/me')),
};

export const eventsApi = {
  list: (params) => data(api.get('/api/events', { params })),
  summary: () => data(api.get('/api/events/summary')),
  get: (id) => data(api.get(`/api/events/${id}`)),
};

export const documentsApi = {
  upload: (formData) =>
    data(api.post('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
  list: () => data(api.get('/api/documents')),
  get: (id) => data(api.get(`/api/documents/${id}`)),
  delete: (id) => api.delete(`/api/documents/${id}`),
};

export const devicesApi = {
  list: () => data(api.get('/api/devices')),
  get: (id) => data(api.get(`/api/devices/${id}`)),
  register: (body) => data(api.post('/api/devices/register', body)),
};

export const usersApi = {
  list: () => data(api.get('/api/users')),
  create: (body) => data(api.post('/api/users', body)),
  get: (id) => data(api.get(`/api/users/${id}`)),
  update: (id, body) => data(api.patch(`/api/users/${id}`, body)),
  delete: (id) => api.delete(`/api/users/${id}`),
};

export const auditApi = {
  list: (params) => data(api.get('/api/audit', { params })),
};
