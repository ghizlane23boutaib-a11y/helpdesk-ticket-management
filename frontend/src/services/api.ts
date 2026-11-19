import axios from 'axios'

// In development, Vite proxies /api and /sanctum to the Laravel server (see vite.config.ts).
// Set VITE_API_URL to call the API directly (e.g. http://127.0.0.1:8000/api).
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  // Authentication uses Laravel's HttpOnly session cookie (Sanctum SPA mode):
  // the browser sends it automatically, and no token is stored in JavaScript.
  withCredentials: true,
  // Send Laravel's XSRF-TOKEN cookie back in the X-XSRF-TOKEN header (CSRF protection).
  withXSRFToken: true,
})

export default api
