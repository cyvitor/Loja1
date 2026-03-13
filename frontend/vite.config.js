import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy: /api -> BACKEND (ajuste target se BACKEND_URL em src/config/settings.js for diferente)
const PROXY_TARGET = 'http://172.16.56.200'
const PROXY_PATH = '/fanaticos_backend'

// Base path: se VITE_BASE_PATH estiver definido (ex: /fanaticos/fanaticos_frontend/), usa ele; senão usa / (raiz)
// Para produção em subdiretório: VITE_BASE_PATH=/fanaticos/fanaticos_frontend/ npm run build
const BASE_PATH = process.env.VITE_BASE_PATH || '/'

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    react()
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: PROXY_TARGET,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, PROXY_PATH)
      }
    }
  }
})
