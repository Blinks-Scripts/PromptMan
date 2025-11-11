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


chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === "GET_GOOGLE_TOKEN_REQUEST") {
    console.log("Received token request:", req.id);

    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      const msg = {
        type: "GET_GOOGLE_TOKEN_RESPONSE",
        id: req.id,
        success: !chrome.runtime.lastError,
        token: token || null,
        error: chrome.runtime.lastError?.message || null,
      };
      console.log("Sending token response:", msg);
      // Send the response separately by ID
      chrome.runtime.sendMessage(msg);
    });
  }
});
