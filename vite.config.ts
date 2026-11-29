import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      // Forward API calls to the Express backend (server/index.ts) during development.
      '/api': {
        target: process.env.VITE_DEV_API_TARGET || 'http://localhost:8787',
        changeOrigin: false,
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
