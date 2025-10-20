import React from "react";
import { Prompt, PromptCategory } from "../popup/PopupApp";
import { CategoryMeta } from "../models/CategoryMeta";
export const PromptLibraryDisplay = ({prompts, savedPrompts, categorySelection, handleToggleOpenPrompt, handleAddPromptToBuilder, handleDeleteSavedPrompt}:
  {prompts: Prompt[], savedPrompts: {[K in PromptCategory]: Prompt[]}, categorySelection: PromptCategory, handleToggleOpenPrompt: () => (e: React.MouseEvent<HTMLDivElement>) => void, handleAddPromptToBuilder: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void, handleDeleteSavedPrompt: (prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void}
) => {
  return (
    <div className="column">
      <div className="pl-icon"
      style={{fontSize: "2rem"}}>{CategoryMeta[categorySelection].icon}</div>
      <div className="pl-label">{CategoryMeta[categorySelection].label}</div>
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
          {savedPrompts[categorySelection]
          && savedPrompts[categorySelection].map((prompt) => (
            <div
              key={prompt.id}
              className="pl-row"
            >
              <div
                style={{
                  width: "100%",
                }}
              >
                <div style={{ fontWeight: "bold", fontSize: "1.2rem" }} className="label">{prompt.title}</div>
                <div
                  style={{ whiteSpace: "pre-wrap" }}
                  className="pl-row-content"
                  onClick={handleToggleOpenPrompt()}
                >
                  {prompt.prompt}
                </div>
              </div>
              <div className="pl-row-buttons-container">
                <button
                  className="button"
                  onClick={handleAddPromptToBuilder(prompt)}
                >
                  Add to Builder
                </button>
                <button
                  className="button"
                  onClick={handleDeleteSavedPrompt(prompt)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
          }
        </div>
      </div>
    </div>
  )
}