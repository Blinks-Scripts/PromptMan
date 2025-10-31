import React from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import { onDoubleClick } from '../utilities/onDoubleClick';
import type { PromptBuilderMethods, SavedPromptRowMethods } from '../models/PromptRowMethods';
import { roleIcons } from '../models/RoleIcons';
import { ButtonBorderWrapper } from './ButtonBorderWrapper';

export const ConditionalDisplayEditor = ({prompt, tempPrompt, setTempPrompt, handleAction}: {prompt: Prompt, tempPrompt: Prompt, setTempPrompt: (prompt: Prompt) => void, handleAction: (method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => void}) => {

  const handleSetRole = (role: "system" | "assistant" | "user") =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const newPrompt = structuredClone(tempPrompt);
      newPrompt.role = role;
      setTempPrompt(newPrompt);
    };

  return (
    <>
      {!prompt.editing &&
        <div
          className={`pb-row-content`}
          onClick={onDoubleClick(handleAction("edit", prompt))}
        >
          &nbsp;{roleIcons[prompt.role]} {prompt.prompt}
        </div>
      }
      {
        prompt.editing &&
        <div className="column">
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
          <textarea
            className="pb-text-input"
            value={tempPrompt.prompt}
            onChange={(e) => {
              const newTempPrompt = Object.create(prompt);
              newTempPrompt.prompt = e.target.value;
              newTempPrompt.isEdited = true;
              newTempPrompt.role = tempPrompt.role;
              setTempPrompt(newTempPrompt);
            }}
          />
        </div>
      }

    </>
  );
}

export const ConditionalDisplayEditorUnmanaged = ({prompt, tempPrompt, setTempPrompt, toggleOpen, handleAction}: {prompt: Prompt, tempPrompt: Prompt, setTempPrompt: (prompt: Prompt) => void, toggleOpen: () => (e: React.MouseEvent<HTMLDivElement>) => void, handleAction: (method: SavedPromptRowMethods, prompt: Prompt) => void}) => {

  return (
    <>
      {!prompt.editing &&
        <div
          style={{ whiteSpace: "pre-wrap" }}
          className="pl-row-content"
          onClick={onDoubleClick(toggleOpen())}
        >
          {prompt.role}: {prompt.prompt}
        </div>
      }
      {
        prompt.editing &&
        <>

          <textarea
            className="pb-text-input"
            value={tempPrompt.prompt}
            onChange={(e) => {
              const newTempPrompt = Object.create(prompt);
              newTempPrompt.prompt = e.target.value;
              newTempPrompt.isEdited = true;
              setTempPrompt(newTempPrompt);
            }}
          />
        </>
      }
    </>
  );
}