import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendOrigin = process.env.VITE_BACKEND_ORIGIN || 'http://10.10.1.75:8080';
const devHost = '10.10.1.75';//process.env.VITE_DEV_HOST || '10.10.1.75';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: devHost,
    port: 3000,
    proxy: {
      '/api': {
        target: backendOrigin,
        changeOrigin: true,
      },
      '/ws': {
        target: backendOrigin,
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
