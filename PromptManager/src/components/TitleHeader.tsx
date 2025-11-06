import Browser from "webextension-polyfill";
import { useAuth } from "../common/AuthContext";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

const extensionId = chrome.runtime.id;

const openAuthWindow = async (provider: string) => {
  try {
    const res: any = await Browser.runtime.sendMessage({ type: "GET_GOOGLE_TOKEN" });
    if (res.success) {
      console.log("Got access token:", res.token);
    } else {
      console.error("Auth error:", res.error);
    }
  } catch (err) {
    console.error("Failed to get token:", err);
  }
};

export function TitleHeader() {
  const { auth } = useAuth();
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