import axios from 'axios';
import { AUTH_KEY } from '../config';

export const getAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch {
    return null;
  }
};
export const setAuth = (a) => localStorage.setItem(AUTH_KEY, JSON.stringify(a));
export const clearAuth = () => localStorage.removeItem(AUTH_KEY);

// One Axios instance for the whole app.
// '/api' is proxied by Vite to the Spring Boot server on port 8099.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// 1) attach the JWT to every request
http.interceptors.request.use((cfg) => {
  const auth = getAuth();
  if (auth?.token) cfg.headers.Authorization = `Bearer ${auth.token}`;
  return cfg;
});

// 2) normalise every failure to { status, message }
http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status ?? 0;
    const body = err.response?.data; // backend: { status, message, timestamp }
    const message =
      body?.message ||
      (status === 0
        ? 'Server unreachable. Is the backend running on port 8099?'
        : 'Something went wrong. Please try again.');

    // Spring answers 401/403 with an EMPTY body for a missing/expired token
    if ((status === 401 || status === 403) && !body?.message && getAuth()) {
      clearAuth();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login?expired=1');
      }
    }
    return Promise.reject({ status, message });
  }
);
