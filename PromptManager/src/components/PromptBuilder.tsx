import React from "react";
import { Prompt } from "../popup/PopupApp";
import PromptBuilderList from "./PromptBuilderList";
import type { PromptBuilderMethods } from "../models/PromptRowMethods";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

export const PromptBuilder = ({children, prompts, setPrompts, handlePromptAction}: {children: React.ReactNode, prompts: Prompt[], setPrompts: React.Dispatch<React.SetStateAction<Prompt[]>>, handlePromptAction: (method: PromptBuilderMethods, prompt?: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void}) => {
  return (
    <div className="feature-container prompt-builder">
      {children}
      <div className="builder-display prompt-list-container">
        <div className="pb-label">Prompt Builder</div>
        <div className="column">
          <div style={{marginRight: "1rem"}}>
            {
              prompts.length > 0 &&
              <PromptBuilderList
                prompts={prompts}
                setPrompts={setPrompts}
                handlePromptBuilderPromptClick={handlePromptAction}
                idStr={"pb-main"}
              />
            }
          </div>
          <div className="row" style={{display: "flex", justifyContent: "space-between", padding: "0.5rem"}}>
            <div style={{display: "flex", flexDirection: "row", alignItems: "center"}}>
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={handlePromptAction("xfer-testing-a")}
                  disabled={prompts.length === 0}
                  >
                  Copy to A Testing
                </button>
              </ButtonBorderWrapper>
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={handlePromptAction("xfer-testing-b")}
                  disabled={prompts.length === 0}
                  >
                  Copy to B Testing
                </button>
              </ButtonBorderWrapper>
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={handlePromptAction("copy")}
                  disabled={prompts.length === 0}
                  >
                  Copy Prompt Builder
                </button>
              </ButtonBorderWrapper>
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={handlePromptAction("save")}
                  disabled={prompts.length === 0}
                  >
                  Save Prompt Builder
                </button>
              </ButtonBorderWrapper>
            </div>
            <div style={{display: "flex", flexDirection: "row", alignItems: "center"}}>
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={handlePromptAction("clear")}
                  disabled={prompts.length === 0}
                >
                  Clear Prompt Builder
                </button>
              </ButtonBorderWrapper>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}