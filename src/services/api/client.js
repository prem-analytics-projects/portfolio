import axios from 'axios';
import { getSession, saveSession, clearSession } from '../storage/session';

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // lets the browser keep the httpOnly refresh cookie
});

// Endpoints that must never carry an Authorization header.
const PUBLIC = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/verify-email',
  '/api/v1/auth/resend-verification',
  '/api/v1/auth/refresh',
  '/api/v1/auth/forgot-password',
];
const isPublic = (url = '') => PUBLIC.some((p) => url.startsWith(p));

function expiresSoon(token, skewSeconds = 15) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 - Date.now() < skewSeconds * 1000;
  } catch {
    return false;
  }
}

function endSession() {
  clearSession();
  if (window.location.pathname !== '/auth') window.location.assign('/auth');
}

let refreshing = null;
function refreshSession() {
  // The refresh token is an httpOnly cookie: scripts cannot read it, the browser sends it by itself.
  if (!getSession()?.accessToken) return Promise.reject(new Error('No session'));
  if (!refreshing) {
    refreshing = axios
      .post(`${BASE}/api/v1/auth/refresh`, null, { withCredentials: true })
      .then((r) => { saveSession(r.data); return r.data.accessToken; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

api.interceptors.request.use(async (config) => {
  if (isPublic(config.url)) return config;
  let token = getSession()?.accessToken;
  if (token && expiresSoon(token)) {
    try { token = await refreshSession(); } catch { endSession(); }
  }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error;
    if (response?.status === 401 && config && !config._retried && !isPublic(config.url) && getSession()?.accessToken) {
      config._retried = true;
      try {
        const token = await refreshSession();
        config.headers.Authorization = `Bearer ${token}`;
        return api(config);
      } catch {
        endSession();
      }
    }
    return Promise.reject(error);
  }
);

// Turns any backend error into { status, message, fields }.
// Backend shape: { success, message, errors: { field: text }, path, timestamp }
export function parseError(err) {
  const d = err?.response?.data;
  return {
    status: err?.response?.status,
    message:
      d?.message ||
      (err?.response?.status === 403
        ? 'You do not have permission to do that.'
        : err?.request && !err?.response
          ? 'Cannot reach the server. Check that the backend is running.'
          : 'Something went wrong.'),
    fields: d?.errors || {},
  };
}
