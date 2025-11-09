import Browser from "webextension-polyfill";
import { useAuth } from "../common/AuthContext";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
import { useState } from "react";

export function TitleHeader({ openSettingsModal }: { openSettingsModal: () => void }) {
  const { auth, openAuthWindow, signOut } = useAuth();
  const title = "PromptMan";

  return (
    <div className={"header"}>

      <div
        style={{ margin: 0 }}
      >
        {title}
      </div>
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
      <ButtonBorderWrapper>
        <button
          className="button header-button"
          onClick={() => signOut()}
        >
          Sign Out
        </button>
      </ButtonBorderWrapper>}
      <ButtonBorderWrapper>
        <button
          className="button header-button"
          onClick={() => openSettingsModal()}
        >
          Options
        </button>
      </ButtonBorderWrapper>
    </div>
  );
}