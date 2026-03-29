import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Default 5175. Override: VITE_DEV_PORT=5180 npm run dev  (also: VITE_PORT or PORT)
// strictPort: false → if that port is busy, Vite uses the next free port (URL is printed in the terminal).
const raw = process.env.VITE_DEV_PORT || process.env.VITE_PORT || process.env.PORT || '5175'
const devPort = Number(raw) || 5175

export default defineConfig({
  plugins: [react()],
  server: {
    port: devPort,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})

