import browser from "webextension-polyfill";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

export function PopoutButton() {
  async function popOut() {
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        await browser.tabs.sendMessage(tab.id, { type: "MOUNT_APP" });
        window.close();
      } else {
        alert("No active tab found.");
      }
    } catch (err) {
      console.error("popout error", err);
      alert("Failed to pop out. See console for details.");
    }
  }

  return (
    <ButtonBorderWrapper>
      <button className="button" onClick={popOut}>
        Pop out
      </button>
    </ButtonBorderWrapper>
  );
}