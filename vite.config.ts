import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Allow the Arena preview host (and its HTTPS proxy) to reach the dev server.
    allowedHosts: ['.e2b.app'],
  },
});
