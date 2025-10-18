import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../common/ThemeContext';
import '../styles.css';
import { InPageApp } from './InPageApp';

export function listenForMount() {
  // set up listener
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === 'MOUNT_APP') {
      mountIntoPage();
      sendResponse?.({ ok: true });
    }
    // return true if async (not needed here)
    return false;
  });
}

let mounted = false;
export function mountIntoPage() {
  if (mounted) return;
  mounted = true;

  // host container appended to page
  const host = document.createElement('div');
  host.id = 'my-ext-host';
  host.style.position = 'fixed';
  host.style.top = '80px';
  host.style.right = '20px';
  host.style.zIndex = '2147483647';
  host.style.pointerEvents = 'auto';
  document.documentElement.appendChild(host);

  // shadow root
  const shadowRoot = host.attachShadow({ mode: 'open' });

  // inject minimal style reset inside shadow
  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial; }
    .app-window { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }
  `;
  shadowRoot.appendChild(style);

  // mount element
  const mountEl = document.createElement('div');
  shadowRoot.appendChild(mountEl);

  // Expose original document in shadow root (optional)
  (shadowRoot as any).__ORIGINAL_DOCUMENT__ = document;

  // Render a tiny react app into the shadow DOM
  const root = createRoot(mountEl);
  root.render(
    <ThemeProvider>
      <InPageApp host={host} shadowRoot={shadowRoot} />
    </ThemeProvider>
  );
}
