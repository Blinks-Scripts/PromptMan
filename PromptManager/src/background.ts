// background.ts
import browser from 'webextension-polyfill';

browser.runtime.onMessage.addListener(async (msg: any, sender: any) => {
  if (msg?.type === 'INJECT_AND_MOUNT' && msg.tabId) {
    try {
      await browser.scripting.executeScript({
        target: { tabId: msg.tabId },
        files: ['src/content/content-script.js'] // for build you must point to the actual built file path
      });
      // optionally run a function to mount:
      await browser.tabs.sendMessage(msg.tabId, { type: 'MOUNT_APP' });
      return { ok: true };
    } catch (e) {
      console.error('Inject failed', e);
      return { ok: false, error: String(e) };
    }
  }
});
