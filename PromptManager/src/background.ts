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
  if (req.type === "GET_GOOGLE_TOKEN") {
    console.log("GET_GOOGLE_TOKEN");
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) {
        console.error("Error getting access token:", chrome.runtime.lastError.message);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        console.log("Got access token:", token);
        sendResponse({ success: true, token });
      }
    });
    return true; // async response
  }
});
