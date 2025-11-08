import Browser from "webextension-polyfill";
import { useAuth } from "../common/AuthContext";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

export function TitleHeader() {
  const { auth, openAuthWindow } = useAuth();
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
          onClick={() => openAuthWindow("google")}
        >
          Sign Out
        </button>
      </ButtonBorderWrapper>}
    </div>
  );
}