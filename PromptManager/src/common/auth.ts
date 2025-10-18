/**
 * Frontend auth helpers.
 *
 * This helper opens a popup window to your backend auth entrypoint.
 * BACKEND must implement:
 *  - GET /auth/start?provider=google -> redirect to provider (with PKCE)
 *  - callback will finish OAuth, create a session/token, then return an HTML that calls:
 *      window.opener.postMessage({ type: 'AUTH_OK', token }, '*');
 *    and then closes itself.
 *
 * Set BACKEND_ORIGIN at runtime via environment or use default below.
 */

const BACKEND_ORIGIN = (import.meta.env.VITE_BACKEND_ORIGIN as string) || 'http://localhost:4000';

export function openAuthWindow(provider = 'google') {
  const url = `${BACKEND_ORIGIN}/auth/start?provider=${encodeURIComponent(provider)}`;
  const authWindow = window.open(url, 'my_ext_auth', 'width=500,height=650');

  function onMessage(e: MessageEvent) {
    if (!e.data) return;
    if (e.data?.type === 'AUTH_OK' && e.data.token) {
      const token = e.data.token as string;
      // Save to localStorage for quick dev usage; for production, prefer browser.storage
      try {
        window.localStorage.setItem('my_ext_token', token);
      } catch (err) {
        console.warn('failed to save token locally', err);
      }
      window.removeEventListener('message', onMessage);
      if (authWindow) authWindow.close();
      // TODO: notify background or popup UI that user is now authenticated (e.g., via runtime.sendMessage)
      console.log('Authenticated (frontend): token saved.');
    } else if (e.data?.type === 'AUTH_ERROR') {
      console.error('Auth error:', e.data.error);
      window.removeEventListener('message', onMessage);
    }
  }

  window.addEventListener('message', onMessage);

  // fallback: if popup closed manually, remove listener
  const interval = setInterval(() => {
    if (authWindow && authWindow.closed) {
      clearInterval(interval);
      window.removeEventListener('message', onMessage);
    }
  }, 500);
}
