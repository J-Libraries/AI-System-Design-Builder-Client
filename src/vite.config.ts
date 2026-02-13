import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://10.10.1.56:8080',
        changeOrigin: true,
      },
      '/ws': {
        target: 'http://10.10.1.56:8080',
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
