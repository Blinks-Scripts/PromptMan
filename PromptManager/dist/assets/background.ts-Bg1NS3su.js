import { b as browser } from "./browser-polyfill-C9RkmLtm.js";
browser.runtime.onMessage.addListener(async (msg, sender) => {
  if ((msg == null ? void 0 : msg.type) === "INJECT_AND_MOUNT" && msg.tabId) {
    try {
      await browser.scripting.executeScript({
        target: { tabId: msg.tabId },
        files: ["src/content/content-script.js"]
        // for build you must point to the actual built file path
      });
      await browser.tabs.sendMessage(msg.tabId, { type: "MOUNT_APP" });
      return { ok: true };
    } catch (e) {
      console.error("Inject failed", e);
      return { ok: false, error: String(e) };
    }
  }
});
