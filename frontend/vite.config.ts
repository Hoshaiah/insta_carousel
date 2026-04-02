import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/rails/active_storage': 'http://localhost:3000',
    },
  },
  build: {
    outDir: '../public/frontend',
    emptyOutDir: true,
  },
})
