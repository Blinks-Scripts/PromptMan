import React from 'react';
import browser from 'webextension-polyfill';
import { useTheme } from '../common/ThemeContext';
import { openAuthWindow } from '../common/auth';

export function PopupApp() {
  const { theme, setTheme } = useTheme();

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

  const handleColorChange =
    (key: "primary" | "secondary" | "accent") =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTheme({ [key]: e.target.value });
    };

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>My Extension</h3>
      </div>

      <div style={{ marginTop: 12 }} className="row">
        <button className="button" onClick={() => openAuthWindow("google")}>
          Sign in
        </button>
        <button className="button" onClick={popOut}>
          Pop out
        </button>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="label">Primary color</div>
        <input
          type="color"
          value={theme.primary}
          onChange={handleColorChange("primary")}
        />

        <div className="label" style={{ marginTop: 8 }}>
          Secondary color
        </div>
        <input
          type="color"
          value={theme.secondary}
          onChange={handleColorChange("secondary")}
        />

        <div className="label" style={{ marginTop: 8 }}>
          Accent color
        </div>
        <input
          type="color"
          value={theme.accent}
          onChange={handleColorChange("accent")}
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
