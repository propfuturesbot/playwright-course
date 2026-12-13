import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The API server (app/server) listens on port 4100 and also serves the built
// files from dist/. In dev, Vite serves the app and proxies the rest to it.
const server = 'http://localhost:4100';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: server, ws: true },
      '/frames': server,
    },
  },
});
