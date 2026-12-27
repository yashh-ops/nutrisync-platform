import axios from 'axios';
import { getCsrfToken } from './csrf.js';

// Every backend route lives under /api. So that a value such as https://my-api.onrender.com (a very common slip in the
// production settings) still works, "/api" is added when it is missing. The value is read when the app is BUILT:
// change it, then redeploy the frontend.
function apiBase(raw) {
  if (!raw) return raw;
  const url = String(raw).trim().replace(/\/+$/, '');
  return /\/api$/.test(url) ? url : `${url}/api`;
}
const baseURL = apiBase(import.meta.env.VITE_API_URL);
if (!baseURL) {
  console.error('VITE_API_URL is not set. Copy .env.example to .env and restart the dev server.');
}

// Every API failure becomes an ApiError with the backend's { message, code, details }.
export class ApiError extends Error {
  constructor({ message, code, status, details }) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export const api = axios.create({
  baseURL,
  withCredentials: true, // send the HttpOnly session cookie
  timeout: 15000,
});

const SAFE_METHODS = ['get', 'head', 'options'];

api.interceptors.request.use((config) => {
  if (!SAFE_METHODS.includes((config.method || 'get').toLowerCase())) {
    const csrf = getCsrfToken();
    if (csrf) config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

// AuthContext registers a callback here to react when a signed-in session dies.
let sessionExpiredHandler = null;
export const onSessionExpired = (handler) => {
  sessionExpiredHandler = handler;
};

const SESSION_DEAD_CODES = ['SESSION_EXPIRED', 'SESSION_INVALID', 'TOKEN_INVALID'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError({
          message: import.meta.env.DEV
            ? `Cannot reach the server at ${baseURL}. Is the backend running? Open ${baseURL}/health to check.`
            : 'Cannot reach the server. Check your connection and try again.',
          code: 'NETWORK_ERROR',
          status: 0,
        })
      );
    }
    const { status, data } = error.response;
    const apiError = new ApiError({
      message: data?.message || 'Something went wrong. Please try again.',
      code: data?.code || 'UNKNOWN_ERROR',
      status,
      details: data?.details,
    });
    if (status === 401 && SESSION_DEAD_CODES.includes(apiError.code)) sessionExpiredHandler?.(apiError);
    return Promise.reject(apiError);
  }
);
