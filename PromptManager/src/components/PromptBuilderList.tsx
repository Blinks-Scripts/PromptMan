import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import React, { useEffect } from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import { PromptBuilderSortableItem } from './PromptBuilderSortableItem';
import type { PromptBuilderMethods } from '../models/PromptRowMethods';
import crypto from "crypto";
import { safeUUID } from '../utilities/safeUUID';

export default function PromptBuilderList({ prompts, setPrompts, onReorder, handlePromptBuilderPromptClick, idStr }: {
  prompts: Prompt[],
  setPrompts: React.Dispatch<React.SetStateAction<Prompt[]>>,
  onReorder?: (items: Prompt[]) => void, // optional callback
  handlePromptBuilderPromptClick: (method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => void,
  idStr: string
}) {

  const sensors = useSensors(useSensor(PointerSensor));
  const roleValues = {
    system: 0,
    assistant: 1,
    user: 2
  }

  useEffect(() => {

  },[prompts]);

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = prompts.findIndex((i) => i.id === active.id);
    const newIndex = prompts.findIndex((i) => i.id === over.id);

    const newOrder = arrayMove(prompts, oldIndex, newIndex);
    setPrompts(newOrder);
    onReorder?.(newOrder); // optional callback to persist order
  };

  const handleSetPrompt = (prompt: Prompt) => {
    const newPrompts = Array.from(prompts);
    const index = newPrompts.findIndex((p) => p.id === prompt.id);
    let newId = newPrompts[index].id;
    if (newPrompts[index].prompt != prompt.prompt) {
      newId = safeUUID();
    }
    newPrompts[index].isEdited = true;
    newPrompts[index].editing = false;
    newPrompts[index].prompt = prompt.prompt;
    newPrompts[index].id = newId;
    newPrompts[index].role = prompt.role;
    setPrompts(newPrompts);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={prompts} strategy={verticalListSortingStrategy}>
        {prompts && Array.from(prompts).sort((a, b) => roleValues[a.role] - roleValues[b.role]).map((prompt) => (
          <PromptBuilderSortableItem
            key={prompt.id}
            prompt={prompt}
            setPrompt={handleSetPrompt}
            handlePromptBuilderAction={handlePromptBuilderPromptClick}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}
