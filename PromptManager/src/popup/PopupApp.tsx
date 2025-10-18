import React from 'react';
import browser from 'webextension-polyfill';
import { useTheme } from '../common/ThemeContext';
import { openAuthWindow } from '../common/auth';

export default function PopupApp(): JSX.Element {
  const { theme, setTheme } = useTheme();

  async function handlePopout() {
    try {
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || typeof tab.id !== 'number') {
        alert('No active tab found (or tab cannot be targeted). Make sure you are on a normal web page, not an extension page or chrome:// page.');
        console.warn('handlePopout: no tab or tab.id', tab);
        return;
      }

      // quick check: show tab.url so you can verify it's something we can inject into
      console.log('Target tab:', tab.id, tab.url);

      // send message to content script and catch errors
      try {
        const response = await browser.tabs.sendMessage(tab.id, { type: 'MOUNT_APP' });
        console.log('tabs.sendMessage response:', response);
        // close popup to let user switch to page
        window.close();
      } catch (err) {
        // log the error and try to show useful info
        console.error('tabs.sendMessage failed:', err);
        // sometimes runtime.lastError contains useful info (when using chrome.* API)
        if ((chrome as any)?.runtime?.lastError) {
          console.error('chrome.runtime.lastError:', chrome.runtime.lastError);
        }
        alert('Failed to message content script. Check the page console and extension service worker console for details.');
      }
    } catch (err) {
      console.error('handlePopout top-level error:', err);
      alert('Unexpected error. See console for details.');
    }
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>My Extension</h3>
      </div>

      <div style={{ marginTop: 12 }} className="row">
        <button className="button" onClick={() => openAuthWindow()}>Sign in</button>
        <button className="button" onClick={handlePopout}>Pop out</button>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="label">Primary color</div>
        <input
          type="color"
          value={theme.primary}
          onChange={(e) => setTheme({ primary: e.target.value })}
        />
        <div style={{ marginTop: 8 }} className="row">
          <label className="label">Dark:</label>
          <input
            type="checkbox"
            checked={theme.dark}
            onChange={(e) => setTheme({ dark: e.target.checked })}
          />
        </div>
      </div>
    </div>
  );
}
