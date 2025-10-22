import React from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import { onDoubleClick } from '../utilities/onDoubleClick';
import type { PromptBuilderRowMethods } from '../models/PromptRowMethods';

export const ConditionalDisplayEditor = ({prompt, tempPrompt, setTempPrompt, handleAction}: {prompt: Prompt, tempPrompt: Prompt, setTempPrompt: (prompt: Prompt) => void, handleAction: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) => {
  return (
    <>
      {!prompt.editing &&
        <div
          className="pb-content"
          onClick={onDoubleClick(handleAction("edit", prompt))}
        >
          {prompt.prompt}
        </div>
      }
      {prompt.editing &&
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
      }
    </>
  );
}

export const ConditionalDisplayEditorUnmanaged = ({prompt, tempPrompt, setTempPrompt, toggleOpen}: {prompt: Prompt, tempPrompt: Prompt, setTempPrompt: (prompt: Prompt) => void, toggleOpen: () => (e: React.MouseEvent<HTMLDivElement>) => void}) => {
  return (
    <>
      {!prompt.editing &&
        <div
          style={{ whiteSpace: "pre-wrap" }}
          className="pl-row-content"
          onClick={onDoubleClick(toggleOpen())}
        >
          {prompt.prompt}
        </div>
      }
      {prompt.editing &&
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
      }
    </>
  );
}