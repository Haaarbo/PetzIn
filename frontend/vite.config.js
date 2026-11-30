import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// em dev o Vite repassa /api para o CakePHP (no Docker quem faz isso é o nginx)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.API_URL ?? 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
