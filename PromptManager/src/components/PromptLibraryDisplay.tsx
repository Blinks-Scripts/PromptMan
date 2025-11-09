import React from "react";
import { anyPromptCategories, AnyPromptCategory, BuilderPrompts, pormptCategoryLabels, Prompt, promptCategories, PromptCategory, PromptLibrary } from "../popup/PopupApp";
import { CategoryMeta } from "../models/CategoryMeta";
import type { SavedPromptRowMethods } from "../models/PromptRowMethods";
import { ConditionalDisplayEditor, ConditionalDisplayEditorUnmanaged } from "./ConditionalDisplayEditor";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";
import PromptBuilderList from "./PromptBuilderList";
import { roleIcons } from "../models/RoleIcons";
import { sortPromptListByRole } from "../utilities/sortPromptListByRole";

export const CategorySelector = ({
  categorySelection,
  handleSetCategorySelection
}: {
  categorySelection: AnyPromptCategory,
  handleSetCategorySelection: (category: AnyPromptCategory) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
}) => {
  return (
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
  );
}

export const CategoryHeader = ({
  categorySelection
}: {
  categorySelection: AnyPromptCategory,
}) => {
  return (
    <div className="row">
      <div className="pl-icon" style={{fontSize: "2rem"}}>{CategoryMeta[categorySelection].icon}</div>
      <div className="pl-label">{CategoryMeta[categorySelection].label}</div>
    </div>
  );
}

export const PromptLibraryContentArea = ({children}: {children: React.ReactNode}) => {
  return (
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
        {children}
      </div>
    </div>
  )
}

export const PromptLibraryItem = ({
  prompt,
  tempPrompt,
  setTempPrompt,
  handleAddPromptToBuilder,
  handleCopyToTesting,
  handleEditButtonClick,
  handleSaveButtonClick,
  handleCancelButtonClick,
  handleDeleteSavedPrompt,
  handleSetRole,
  handleToggleOpenPrompt,
  handleSetTempPrompt,
  handlePromptAction
}: {
  prompt: Prompt,
  tempPrompt: Prompt,
  setTempPrompt: (prompt: Prompt) => void,
  handleAddPromptToBuilder: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleCopyToTesting: (prompt: Prompt, testContainer: "a" | "b") => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleEditButtonClick: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleSaveButtonClick: () => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleCancelButtonClick: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleDeleteSavedPrompt: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleSetRole: (role: "system" | "assistant" | "user") => (e: React.MouseEvent<HTMLButtonElement>) => void,
  handleToggleOpenPrompt: () => (e: React.MouseEvent<HTMLDivElement>) => void,
  handleSetTempPrompt: (prompt: Prompt) => void,
  handlePromptAction: (method: SavedPromptRowMethods, prompt: Prompt) => void
}) => {
  return (
    <div
      key={prompt.id}
      className="pl-row glassy-bg"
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
  )
}

const PromptLibraryBuilderPromptItem = ({
  promptListObj,
  handleAddBuilderPromptToBuilder,
  handleReplacePromptInBuilder
}:{
  promptListObj: BuilderPrompts,
  handleAddBuilderPromptToBuilder: (prompt: Prompt[]) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
  handleReplacePromptInBuilder: (prompt: Prompt[]) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void
}) => {
  return (
    <div className="glassy-bg">
      <div className="column" style={{width: "100%", boxSizing: "border-box" }}>
        <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", fontWeight: "bold", fontSize: "0.75rem" }} className="pl-label">
          <div>
            {promptListObj.title}
          </div>
          <ButtonBorderWrapper>
            <button
              className="button"
              style={{alignContent: "center"}}
              onClick={handleReplacePromptInBuilder(promptListObj.prompts)}
            >
              Builder <span style={{fontSize: "1rem"}}>➡</span>
            </button>
          </ButtonBorderWrapper>

        </div>
        <div className="column">
          { promptListObj?.prompts?.length > 0 &&
            sortPromptListByRole(promptListObj.prompts).map((prompt) => {
              return (
                <div
                  key={prompt.id}
                >
                  <div
                    className="row"
                    style={{
                      width: "100%",
                    }}
                  >
                    <div className="row prompt-title-row" style={{alignSelf: "start", width: "20%", minWidth: "20%", maxWidth: "20%"}}>
                      <div className="pl-label" style={{ textOverflow: "ellipsis", whiteSpace: "nowrap", overflow: "hidden"}} >
                        {roleIcons[prompt.role]} {prompt.title}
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
  )
}

export const PromptLibraryDisplay = ({
  children,
  prompts,
  savedPrompts,
  categorySelection,
  handleAddPromptToBuilder,
  handleAddBuilderPromptToBuilder,
  handleReplacePromptInBuilder,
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
  handleAddBuilderPromptToBuilder: (prompt: Prompt[]) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
  handleReplacePromptInBuilder: (prompt: Prompt[]) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void,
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
        <CategorySelector
          categorySelection={categorySelection}
          handleSetCategorySelection={handleSetCategorySelection}
        />
        <CategoryHeader
          categorySelection={categorySelection}
        />
          <PromptLibraryContentArea>
            {categorySelection !== "builderPrompts" &&
              savedPrompts[categorySelection]
              && savedPrompts[categorySelection].map((prompt) => {
                return (
                  <PromptLibraryItem
                    prompt={prompt}
                    handleAddPromptToBuilder={handleAddPromptToBuilder}
                    handleEditButtonClick={handleEditButtonClick}
                    handleSaveButtonClick={handleSaveButtonClick}
                    handleCancelButtonClick={handleCancelButtonClick}
                    handleCopyToTesting={handleCopyToTesting}
                    handleDeleteSavedPrompt={handleDeleteSavedPrompt}
                    handleSetTempPrompt={handleSetTempPrompt}
                    handleSetRole={handleSetRole}
                    handleToggleOpenPrompt={handleToggleOpenPrompt}
                    handlePromptAction={handlePromptAction}
                    tempPrompt={tempPrompt}
                    setTempPrompt={setTempPrompt}
                  />
                );
              }
            )}
            {categorySelection === "builderPrompts"
              && savedPrompts[categorySelection] !== undefined
              && savedPrompts[categorySelection].map((promptListObj: BuilderPrompts) => {
                return (
                  <PromptLibraryBuilderPromptItem
                    promptListObj={promptListObj}
                    handleAddBuilderPromptToBuilder={handleAddBuilderPromptToBuilder}
                    handleReplacePromptInBuilder={handleReplacePromptInBuilder}
                  />
                );
              })
            }
          </PromptLibraryContentArea>
      </div>
    </div>
  );
}