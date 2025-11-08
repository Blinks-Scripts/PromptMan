import React from "react";
import { AnyPromptCategory, Prompt, PromptCategory } from "../popup/PopupApp";
import { CategoryMeta } from "../models/CategoryMeta";
import type { SavedPromptRowMethods } from "../models/PromptRowMethods";
import { ConditionalDisplayEditor, ConditionalDisplayEditorUnmanaged } from "./ConditionalDisplayEditor";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
export const PromptSearchDisplay = ({
  prompts,
  categorySelection,
  handleAddPromptToBuilder,
  handleEditSavedPrompt,
  handleDeleteSavedPrompt,
  handlePromptAction,
}: {
  prompts: Prompt[],
  categorySelection: AnyPromptCategory,
  handleAddPromptToBuilder: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleEditSavedPrompt: (method: SavedPromptRowMethods, prompt: Prompt) => void,
  handleDeleteSavedPrompt: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
  handlePromptAction: (method: SavedPromptRowMethods, prompt: Prompt) => void,
}) => {
  const [tempPrompt, setTempPrompt] = React.useState({} as Prompt);

  const handleSetTempPrompt = (prompt: Prompt) => {
    setTempPrompt(prompt);
  }

  const handleToggleOpenPrompt = () =>
    (e: React.MouseEvent<HTMLDivElement>) =>
    (e.target as HTMLDivElement).classList.contains("open")
      ? (e.target as HTMLDivElement).classList.remove("open")
      : (e.target as HTMLDivElement).classList.add("open");

  const handleEditButtonClick = (prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      console.log("prompt: ", prompt);
      handlePromptAction("edit", prompt);
      handleSetTempPrompt(prompt);
    }

  const handleSaveButtonClick = () =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      handlePromptAction("save", tempPrompt);
      handleSetTempPrompt({} as Prompt);
    }

  const handleCancelButtonClick = (prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      handlePromptAction("save", prompt);
      handleSetTempPrompt({} as Prompt);
    }

  return (
    <div className="column search-display prompt-list-container">
      <div className="pl-icon" style={{fontSize: "2rem"}}>
        {CategoryMeta["search"].icon}
      </div>
      <div className="pl-label">
        {CategoryMeta["search"].label}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "6rem",
          maxHeight: "60vh",
        }}
      >
        <div
          style={{
            height: "100%",
            overflowY: "auto",
          }}
        >
          {prompts
          && prompts.map((prompt) => (
            <div
              key={prompt.id}
              className="pl-row"
            >
              <div
                style={{
                  width: "100%",
                }}
              >
                <div style={{ fontWeight: "bold", fontSize: "1.2rem" }} className="pl-label">{prompt.title}</div>
                <ConditionalDisplayEditorUnmanaged
                  prompt={prompt}
                  tempPrompt={tempPrompt}
                  setTempPrompt={handleSetTempPrompt}
                  toggleOpen={handleToggleOpenPrompt}
                  handleAction={handlePromptAction}
                />
              </div>
              <div className="pl-row-buttons-container">
                {prompt.editing &&
                  <>
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleCancelButtonClick(prompt)}
                        >
                        Cancel
                      </button>
                    </ButtonBorderWrapper>
                    <ButtonBorderWrapper>
                      <button
                        className="button"
                        onClick={handleSaveButtonClick()}
                        >
                        Save
                      </button>
                    </ButtonBorderWrapper>
                  </>
                }
                {!prompt.editing &&
                  <ButtonBorderWrapper>
                    <button
                      className="button"
                      onClick={handleEditButtonClick(prompt)}
                    >
                      Edit
                    </button>
                  </ButtonBorderWrapper>
                }
                <ButtonBorderWrapper>
                  <button
                    className="button"
                    onClick={handleAddPromptToBuilder(prompt)}
                  >
                    Add to Builder
                  </button>
                </ButtonBorderWrapper>
                <ButtonBorderWrapper>
                  <button
                    className="button"
                    onClick={handleDeleteSavedPrompt(prompt)}
                  >
                    Delete
                  </button>
                </ButtonBorderWrapper>
              </div>
            </div>
          ))
          }
        </div>
      </div>
    </div>
  )
}