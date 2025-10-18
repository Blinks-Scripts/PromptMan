import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../common/ThemeContext';
import '../styles.css';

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

function InPageApp({ host, shadowRoot }: { host: HTMLElement; shadowRoot: ShadowRoot }) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const header = shadowRoot.querySelector('.header') as HTMLElement | null;
    if (!header) return;

    function onPointerDown(e: PointerEvent) {
      dragging.current = true;
      offset.current.x = e.clientX - host.getBoundingClientRect().left;
      offset.current.y = e.clientY - host.getBoundingClientRect().top;
      (e.target as HTMLElement).setPointerCapture?.((e as any).pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (!dragging.current) return;
      host.style.left = `${e.clientX - offset.current.x}px`;
      host.style.top = `${e.clientY - offset.current.y}px`;
      host.style.right = 'auto';
    }
    function onPointerUp(e: PointerEvent) {
      dragging.current = false;
    }

    header.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      header.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [host, shadowRoot]);

  // simple in-page UI
  return (
    <div className="app-window">
      <div className="header">
        <div style={{ flex: 1, fontWeight: 700 }}>My Ext — in page</div>
        <div>
          <button
            className="button"
            onClick={() => {
              // remove host to "close"
              host.remove();
            }}
          >
            Close
          </button>
        </div>
      </div>
      <div className="content" ref={contentRef}>
        <div style={{ marginBottom: 8 }}>
          Welcome — this is mounted as a Shadow DOM window. It can safely maintain styles separate from page CSS.
        </div>
        <div>
          <small>Tip: drag the header to move, close to remove.</small>
        </div>
      </div>
    </div>
  );
}
