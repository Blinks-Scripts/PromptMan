import React, { useEffect, useRef } from 'react';
import '../styles.css';

export function InPageApp({ host, shadowRoot }: { host: HTMLElement; shadowRoot: ShadowRoot }) {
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
          <ButtonBorderWrapper>
      <button
            className="button"
            onClick={() => {
              // remove host to "close"
              host.remove();
            }}
          >
            Close
          </button>
      </ButtonBorderWrapper>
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