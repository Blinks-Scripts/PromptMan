# My WebExtension — Vite + React + TypeScript Starter

Features:
- Vite + React + TypeScript
- Manifest V3, crxjs plugin for packaging
- Popup UI (`popup.html`) with dynamic theming (CSS vars)
- Pop out into the active page: mounts React app into a Shadow DOM movable window
- Theme `shader` uses `tinycolor2` to compute readable foreground color
- Browser storage wrappers (chrome/storage via webextension-polyfill)
- Frontend auth helper that opens a backend OAuth flow (expects backend to postMessage back a token)
- Background service worker stub

## Quick start

1. Clone or create folder and paste files from this repo structure.
2. Install dependencies:
```bash
npm install
