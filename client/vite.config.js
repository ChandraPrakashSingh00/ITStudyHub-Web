import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import process from 'node:process'

// Where the Express server runs. Override with API_PROXY_TARGET=http://localhost:5001 if 5000 is taken.
const API_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:5000'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    // Forward API calls and uploaded files to the Express server (cd server && npm run dev)
    proxy: {
      '/api': API_TARGET,
      '/uploads': API_TARGET,
    },
  },
})
