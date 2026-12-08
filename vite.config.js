import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Spring Boot backend runs on port 8099.
// In dev the browser talks to Vite (5173) and Vite forwards /api/* to 8099,
// so no CORS setup is needed on the backend.
const backend = 'http://localhost:8099';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target: backend, changeOrigin: true } } },
  preview: { port: 5173, proxy: { '/api': { target: backend, changeOrigin: true } } },
});
