import React from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import { onDoubleClick } from '../utilities/onDoubleClick';
import type { PromptBuilderMethods, SavedPromptRowMethods } from '../models/PromptRowMethods';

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
          className="pb-content"
          onClick={onDoubleClick(handleAction("edit", prompt))}
        >
          {prompt.role}: {prompt.prompt}
        </div>
      }
      {
        prompt.editing &&
        <>
          <div className="pb-row-buttons-container">
            <button
              className="button"
              onClick={handleSetRole("system")}
            >
              System
            </button>
            <button
              className="button"
              onClick={handleSetRole("assistant")}
            >
              Assistant
            </button>
            <button
              className="button"
              onClick={handleSetRole("user")}
            >
              User
            </button>
          </div>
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
          <label className="pb-label" htmlFor='prompt-type'>
            Prompt Type:
            <input id="prompt-type" type="radio" name="promptType" />
          </label>
        </>
      }

    </>
  );
}

export const ConditionalDisplayEditorUnmanaged = ({prompt, tempPrompt, setTempPrompt, toggleOpen, handleAction}: {prompt: Prompt, tempPrompt: Prompt, setTempPrompt: (prompt: Prompt) => void, toggleOpen: () => (e: React.MouseEvent<HTMLDivElement>) => void, handleAction: (method: SavedPromptRowMethods, prompt: Prompt) => void}) => {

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
          <div className="pb-row-buttons-container">
            <button
              className="button"
              onClick={handleSetRole("system")}
            >
              System
            </button>
            <button
              className="button"
              onClick={handleSetRole("assistant")}
            >
              Assistant
            </button>
            <button
              className="button"
              onClick={handleSetRole("user")}
            >
              User
            </button>
          </div>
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