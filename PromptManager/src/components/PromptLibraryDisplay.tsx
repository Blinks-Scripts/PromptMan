import React from "react";
import { anyPromptCategories, AnyPromptCategory, BuilderPrompts, pormptCategoryLabels, Prompt, promptCategories, PromptCategory, PromptLibrary } from "../popup/PopupApp";
import { CategoryMeta } from "../models/CategoryMeta";
import type { SavedPromptRowMethods } from "../models/PromptRowMethods";
import { ConditionalDisplayEditor, ConditionalDisplayEditorUnmanaged } from "./ConditionalDisplayEditor";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
import PromptBuilderList from "./PromptBuilderList";
export const PromptLibraryDisplay = ({
  children,
  prompts,
  savedPrompts,
  categorySelection,
  handleAddPromptToBuilder,
  handleEditSavedPrompt,
  handleDeleteSavedPrompt,
  handlePromptAction,
  handleSetCategorySelection
}: {
  children: React.ReactNode
  prompts: Prompt[] | BuilderPrompts[],
  savedPrompts: PromptLibrary,
  categorySelection: AnyPromptCategory,
  handleAddPromptToBuilder: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleEditSavedPrompt: (method: SavedPromptRowMethods, prompt: Prompt) => void,
  handleDeleteSavedPrompt: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
  handlePromptAction: (method: SavedPromptRowMethods, prompt: Prompt) => void,
  handleSetCategorySelection: (category: AnyPromptCategory) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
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

  const handleCopyToTesting = (prompt: Prompt, testContainer: "a" | "b") =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      const action = `xfer-testing-${testContainer}` as SavedPromptRowMethods;
      handlePromptAction(action, prompt);
    }

  const handleSetRole = (role: "system" | "assistant" | "user") =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const newPrompt = structuredClone(tempPrompt);
      newPrompt.role = role;
      setTempPrompt(newPrompt);
    };

  console.log("categorySelection: ", categorySelection);

  return (
    <div className="feature-container prompt-library">
      <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
        <div className="feature-label">
          Prompt Library
        </div>
        <div>
          {children}
        </div>
      </div>

      {/* prompt category buttons */}
      <div className="column library-display prompt-list-container">
        <div className="flex-wrap-container">
          {anyPromptCategories.map((category) => {
            if (category === "search") return null;
            return (
              <ButtonBorderWrapper>
                <button
                  key={category}
                  className={category == categorySelection ? "category-button selected" : "category-button"}
                  onClick={handleSetCategorySelection(category)}
                >
                  <div>
                    {pormptCategoryLabels[category]}
                  </div>
                </button>
              </ButtonBorderWrapper>
            );
          })}
        </div>
        <div className="row">
          <div className="pl-icon" style={{fontSize: "2rem"}}>{CategoryMeta[categorySelection].icon}</div>
          <div className="pl-label">{CategoryMeta[categorySelection].label}</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            maxHeight: "80vh",
          }}
        >
          <div
            style={{
              height: "100%",
              overflowY: "auto",
            }}
          >
            {categorySelection !== "builderPrompts" &&
              savedPrompts[categorySelection]
              && savedPrompts[categorySelection].map((prompt) => {
                return (
                  <div
                    key={prompt.id}
                    className="pl-row"
                  >
                    <div
                      style={{
                        width: "100%",

                      }}
                    >
                      <div className="row prompt-title-row">
                        <div style={{ fontWeight: "bold", fontSize: "1.2rem" }} className="pl-label">
                          {prompt.title}
                        </div>
                        {
                          !prompt.editing &&
                          <div style={{display: "flex", width: "max-content", justifyContent: "flex-end" }}>
                            <ButtonBorderWrapper>
                              <button
                                className="button"
                                onClick={handleAddPromptToBuilder(prompt)}
                              >
                                + Builder
                              </button>
                            </ButtonBorderWrapper>
                            <ButtonBorderWrapper>
                              <button
                                className="button"
                                onClick={handleCopyToTesting(prompt, "a")}
                              >
                                + A
                              </button>
                            </ButtonBorderWrapper>
                            <ButtonBorderWrapper>
                              <button
                                className="button"
                                onClick={handleCopyToTesting(prompt, "b")}
                              >
                                + B
                              </button>
                            </ButtonBorderWrapper>
                            <ButtonBorderWrapper>
                              <button
                                className="button"
                                onClick={handleEditButtonClick(prompt)}
                                >
                                Edit
                              </button>
                            </ButtonBorderWrapper>
                          </div>
                        }
                        {
                          prompt.editing &&
                          <div className="pb-row-buttons-container">
                            <ButtonBorderWrapper>
                              <button
                                className={`button ${tempPrompt.role === "system" ? "radio-selection" : ""}`}
                                onClick={handleSetRole("system")}
                              >
                                System
                              </button>
                            </ButtonBorderWrapper>
                            <ButtonBorderWrapper>
                              <button
                                className={`button ${tempPrompt.role === "assistant" ? "radio-selection" : ""}`}
                                onClick={handleSetRole("assistant")}
                              >
                                Assistant
                              </button>
                            </ButtonBorderWrapper>
                            <ButtonBorderWrapper>
                              <button
                                className={`button ${tempPrompt.role === "user" ? "radio-selection" : ""}`}
                                onClick={handleSetRole("user")}
                              >
                                User
                              </button>
                            </ButtonBorderWrapper>
                          </div>
                        }
                      </div>
                      <div className="row">
                        <ConditionalDisplayEditorUnmanaged
                          prompt={prompt}
                          tempPrompt={tempPrompt}
                          setTempPrompt={handleSetTempPrompt}
                          toggleOpen={handleToggleOpenPrompt}
                          handleAction={handlePromptAction}
                        />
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
                              <ButtonBorderWrapper>
                                <button
                                  className="button"
                                  onClick={handleDeleteSavedPrompt(prompt)}
                                >
                                  Delete
                                </button>
                              </ButtonBorderWrapper>
                            </>
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
            )}
            {categorySelection === "builderPrompts"
              && savedPrompts[categorySelection] !== undefined
              && savedPrompts[categorySelection].map((promptListObj: BuilderPrompts) => {
                return (
                  <div>
                    <div className="row">
                      <div style={{ fontWeight: "bold", fontSize: "1.2rem" }} className="pl-label">
                        {promptListObj.title}
                      </div>
                      <div className="column">
                        { promptListObj?.prompts?.length > 0 &&
                          promptListObj.prompts.map((prompt) => {
                            return (
                              <div
                                key={prompt.id}
                              >
                                <div
                                  style={{
                                    width: "100%",
                                  }}
                                >
                                  <div className="row prompt-title-row">
                                    <div style={{ fontWeight: "bold", fontSize: "1.2rem" }} className="pl-label">
                                      {prompt.title}
                                    </div>
                                  </div>
                                  <div className="row">
                                    {prompt.prompt}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        }
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>
      </div>
    </div>
  );
}