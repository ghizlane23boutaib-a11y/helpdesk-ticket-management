import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiTarget = process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    // Forward API and Sanctum (CSRF cookie) requests to the Laravel server during development.
    // The browser then sees a single origin, so the session cookie works without CORS setup.
    proxy: {
      '/api': apiTarget,
      '/sanctum': apiTarget,
    },
  },
})
