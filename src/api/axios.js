import axios from 'axios';
import toast from 'react-hot-toast';

// ─── Direct call to Spring Boot backend on port 9005 ───────────
// CORS is handled by the fixed SecurityConfig.java on the backend.
const API = axios.create({
  baseURL: 'http://localhost:9005',
  timeout: 30000,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ── Attach JWT on every request ────────────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('chs_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Global error handler ───────────────────────────────────────
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response) {
      const msg = 'Cannot reach server. Make sure Spring Boot is running on port 9005.';
      toast.error(msg, { duration: 6000 });
      return Promise.reject({ message: msg, status: 0 });
    }

    const status  = error.response.status;
    const data    = error.response.data;
    const message =
      data?.message || data?.error ||
      (typeof data === 'string' ? data : null) ||
      error.message || 'Something went wrong';

    if (status === 401) {
      localStorage.removeItem('chs_token');
      localStorage.removeItem('chs_user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (status === 403) {
      toast.error('Access denied (403). CORS issue — check SecurityConfig.java fix.');
    } else if (status >= 500) {
      toast.error(`Server error (${status}). Check backend logs.`);
    }

    return Promise.reject({ message, status });
  }
);

export default API;