import axios from 'axios'

// In development, Vite proxies /api to the Laravel server (see vite.config.ts).
// Set VITE_API_URL to call the API directly (e.g. http://127.0.0.1:8000/api).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { Accept: 'application/json' },
})

export default api
