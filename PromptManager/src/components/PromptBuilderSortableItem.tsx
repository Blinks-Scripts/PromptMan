import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import { ConditionalDisplayEditor } from './ConditionalDisplayEditor';
import type { PromptBuilderMethods } from '../models/PromptRowMethods';
import { roleIcons } from "../models/RoleIcons";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

export function PromptBuilderSortableItem({ prompt, setPrompt, handlePromptBuilderAction }: {prompt: Prompt, setPrompt: (p: Prompt) => void, handlePromptBuilderAction: (method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => void}) {

  const [tempPrompt, setTempPrompt] = React.useState(prompt);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
  useSortable({ id: prompt.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? "grabbing" : "default",
    userSelect: "none" as "none",
  };

  if (!prompt.prompt) return null;

  const handleSaveTempPrompt = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log("saving temp prompt: ", tempPrompt);
    console.log("tempprompt.role: ", tempPrompt.role);
    setPrompt(tempPrompt);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="pb-row"
    >
      {/* Handle only — starts the drag */}
      <div
        {...attributes}
        {...listeners}
        className="handle cursor-grab text-gray-400 hover:text-gray-600"
      >
        ⋮⋮⋮⋮
      </div>

      {/* Clickable label */}
      <div
        className={`pb-row-content-container ${roleIcons[prompt.role]}`}
      >
        <ConditionalDisplayEditor
          prompt={prompt}
          tempPrompt={tempPrompt}
          setTempPrompt={setTempPrompt}
          handleAction={handlePromptBuilderAction}
        />
        <div
          className="pb-row-buttons-container"
        >
          {
            prompt.editing &&
            <ButtonBorderWrapper>
              <button
                className="pb-row-button"
                onClick={handleSaveTempPrompt}
              >
                Save
              </button>
            </ButtonBorderWrapper>
          }
          <div
            className="pb-row-button"
            onClick={handlePromptBuilderAction("delete", prompt)}
          >
            {/* trash icon */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="false" role="img">
              <title>Delete</title>
              <g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18" />
                <path d="M8 6V4.5a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4.5V6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}