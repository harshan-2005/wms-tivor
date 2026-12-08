import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API runs on port 3000 (NestJS). The screen runs on 5173 and
// forwards /api calls to it, so no CORS or URL settings are needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
