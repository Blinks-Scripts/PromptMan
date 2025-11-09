import React from "react";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

export const menuOptions = [
  "api-keys",
  "profile"
] as const;

export const menuOptionsLabels = {
  "api-keys": "API Keys",
  "profile": "Profile",
}

export type MenuOption = typeof menuOptions[number];

export const SettingsModal = ({closeSettingsModal}: {closeSettingsModal: () => void}) => {
  const [selectedOption, setSelectedOption] = React.useState("api-keys");

  const handleSetSelectedOption = (option: MenuOption) => {
    setSelectedOption(option);
  }

  const handleMenuClick = (option: MenuOption) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      handleSetSelectedOption(option);
    }
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="column">
          <div id="settings-modal-header" className="row" style={{display: "flex", justifyContent: "space-between", padding: "0.5rem", alignItems: "center"}}>
            <div id="settings-modal-header-title">
              Settings
            </div>
            <div id="settings-modal-header-buttons">
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={closeSettingsModal}
                  >
                  Close
                </button>
              </ButtonBorderWrapper>
            </div>
          </div>
          <div id="settings-modal-display" className="row" style={{alignItems: "start"}}>
            <div id="left-hand-column" className="column">
              {menuOptions.map((option) => {
                return (
                  <div className="row">
                    <div
                      id={`${option}-menu-option`}
                      className="settings-modal-menu-option"
                      onClick={handleMenuClick(option)}
                    >
                      <label>{menuOptionsLabels[option]}</label>
                    </div>
                  </div>
                );
              })}
            </div>
            <div id="settings-modal-content" className="column">
              <div className="row" style={{padding: "0.5rem", alignItems: "center"}}>
                <div>
                  <label>API Key</label>
                </div>
                <div>
                  <input type="password"/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};