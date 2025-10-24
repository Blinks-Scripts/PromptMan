import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './src/manifest.json';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    crx({ manifest })
  ],
  build: {
    rollupOptions: {
      // Keep default, crxjs handles multiple outputs for extension
    },
    minify: false
  },
  server: {
    port: 5173
  }
});
