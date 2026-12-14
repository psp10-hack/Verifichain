import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 43123,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:43124',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});