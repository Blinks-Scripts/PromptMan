import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './src/manifest.json';
import dotenv from 'dotenv';

dotenv.config();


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
  },
  define: {
    'process.env': {
      REACT_APP_OPEN_AI_KEY: process.env.REACT_APP_OPEN_AI_KEY,
    }
  }
});
