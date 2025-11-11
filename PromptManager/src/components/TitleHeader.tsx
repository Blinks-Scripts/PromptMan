import Browser from "webextension-polyfill";
import { useAuth } from "../common/AuthContext";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
import { useState } from "react";

export function TitleHeader({ openSettingsModal }: { openSettingsModal: () => void }) {
  const { auth, signIn: openAuthWindow, signOut } = useAuth();
  const title = "PromptMan";

  return (
    <div className={"header"}>
      <div className="header-title">
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
        {!auth.valid &&
        <ButtonBorderWrapper>
          <button
            className="button header-button"
            onClick={() => openAuthWindow("google")}
          >
            Sign In
          </button>
        </ButtonBorderWrapper>}
        {auth.valid &&
        <div className="column" style={{ padding: "0rem 0rem 0rem 0rem" }}>
          <div>Signed in as {auth.user.email}</div>
          <ButtonBorderWrapper>
            <button
              className="button header-button"
              onClick={() => signOut()}
            >
              Sign Out
            </button>
          </ButtonBorderWrapper>
        </div>
        }
        <ButtonBorderWrapper>
          <button
            className="button header-button"
            onClick={() => openSettingsModal()}
            style={{
              alignItems: "center",
              justifyContent: "center",
              padding: "0 0.5rem 0 0.5rem"
            }}
          >
            <span style={{ fontSize: "1.5rem" }}>⚙</span>
          </button>
        </ButtonBorderWrapper>
      </div>
    </div>
  );
}