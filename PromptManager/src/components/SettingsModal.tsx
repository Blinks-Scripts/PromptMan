import React, { useState } from "react";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
import { AIProvider, AIProviders } from "../models/Endpoints";
import { useAuth } from "../common/AuthContext";
import { ColorPickers } from "./ColorPickers";

export const menuOptions = [
  "api-keys",
  // "profile",
  "settings",
  "account",
] as const;

export const menuOptionsLabels = {
  "api-keys": "API Keys",
  // "profile": "Profile",
  "settings": "Settings",
  "account": "Account",
} as const;

export type MenuOption = typeof menuOptions[number];

const ApiKeyEntry = ({provider, handleSaveAPIKey}: {provider: AIProvider, handleSaveAPIKey: (provider: AIProvider, token: string) => void}) => {
  const { api } = useAuth();
  const [previousValue, setPreviousValue] = useState(api[provider].token);
  const [inputValue, setInputValue] = React.useState(api[provider].token ? "secret" : "");
  const disabled = inputValue === "secret";

  const handleSet = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }
  const handleSaveClick = () =>
    (e: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>) => {
      const currentValue = inputValue;
      handleSaveAPIKey(provider, currentValue);
      setInputValue("secret");
    }

  const handleEditClick = () =>
    (e: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>) => {
      setPreviousValue(inputValue);
      setInputValue("");
    }

  const handleCancelClick = () =>
    (e: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>) => {
      setInputValue(previousValue);
      setPreviousValue("");
    }

  const buttonMethod = disabled ? handleEditClick : handleSaveClick;
  const buttonLabel = disabled ? "Edit" : "Save";

  return (
    <div className="row" style={{ alignItems: "center"}}>
      <div style={{ minWidth:"20%", maxWidth:"20%" }}>
        <label>{provider} API Key</label>
      </div>
      <div style={{ width:"100%" }}>
        <input disabled={disabled} className="settings-input" type="password" placeholder={inputValue === "secret" ? "secret" : ""} value={inputValue} onChange={handleSet}/>
      </div>
      <ButtonBorderWrapper>
        <button
          className="button"
          onClick={buttonMethod()}
        >
          {buttonLabel}
        </button>
      </ButtonBorderWrapper>
      {
        !disabled &&
        <ButtonBorderWrapper>
          <button
            className="button"
            onClick={handleCancelClick()}
          >
            Cancel
          </button>
        </ButtonBorderWrapper>
      }
    </div>
  );
}

export const SettingsModal = ({closeSettingsModal}: {closeSettingsModal: () => void}) => {
  const [selectedOption, setSelectedOption] = useState<MenuOption>("api-keys");
  const { auth, apiTokenSetters, signUp, signIn, signOut } = useAuth();

  const handleSetSelectedOption = (option: MenuOption) => {
    console.log("Selected option: ", option);
    setSelectedOption(option);
  }

  const handleMenuClick = (option: MenuOption) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      handleSetSelectedOption(option);
    }

  const handleSaveAPIKey = (provider: AIProvider, token: string) => {
      if (token === "secret") {
        console.error("invalid token: tried to save a placeholder value");
      }
      apiTokenSetters[provider](token);
  }

  const handleSignUpClick = () =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      console.log("sign up clicked");
      signUp();
    }

  const handleSignInClick = () =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      console.log("sign in clicked");
      signIn("google");
    }

  const handleSignOutClick = () =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      console.log("sign out clicked");
      signOut();
    }

  const handleRedirect = async () => {
    const url = new URL("https://create-checkout-session-178656249961.us-central1.run.app/");
    const productId = "prod_TQbMtjJYr7GJFd";
    const userAuthToken = auth.token;
    const data = {
      productId
    };
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "user-auth-token": `Bearer ${userAuthToken}`
      },
      body: JSON.stringify(data),
    };
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`Failed to create checkout session: ${response.status}`);
    }
    const responseData = (await response.json());
    if (responseData.url !== undefined) {
      const checkoutUrl = responseData.url;
      window.open(checkoutUrl, "_blank");
    } else {
      window.alert("Failed to create checkout session: " + responseData.message);
    }
  }

  const handleGetPremiumClick = () =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      console.log("get premium clicked");
      if (!auth.valid || !auth.token) {
        window.alert("Please sign in first");
        return;
      }
      handleRedirect();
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
                      className={`settings-modal-menu-option`}
                      style={selectedOption === option ? { backgroundColor: "var(--color-accent-opacity)", color: "var(--color-accent-foreground)" } : {}}
                      onClick={handleMenuClick(option)}
                    >
                      <label>{menuOptionsLabels[option]}</label>
                    </div>
                  </div>
                );
              })}
            </div>
            <div id="settings-modal-content" className="column">
              {
                selectedOption === "api-keys"
                && AIProviders.map((provider) =>
                  <ApiKeyEntry
                    provider={provider}
                    handleSaveAPIKey={handleSaveAPIKey}
                  />
                )
              }
              {
                selectedOption === "settings"
                && <div>
                  Settings
                  {/* color pickers */}
                  <div
                    style={{ display: "block" }}
                    // style={{ display: "none" }}
                    className="row"
                  >
                    <ColorPickers />
                  </div>
                </div>
              }
              {
                selectedOption === "account"
                && <div>
                  Account
                  {/* color pickers */}
                  <div
                    style={{ display: "block" }}
                    // style={{ display: "none" }}
                    className="row"
                  >
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleSignUpClick()}
                      >
                        Sign Up
                      </button>
                    </ButtonBorderWrapper>
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleSignInClick()}
                      >
                        Sign In
                      </button>
                    </ButtonBorderWrapper>
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleSignOutClick()}
                      >
                        Sign Out
                      </button>
                    </ButtonBorderWrapper>
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleGetPremiumClick()}
                      >
                        Get Premium Subscription
                      </button>
                    </ButtonBorderWrapper>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};