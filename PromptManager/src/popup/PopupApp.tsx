import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React, { useEffect } from 'react';
import { SignInButton } from '../components/SignInButton';
import { PopoutButton } from '../components/PopoutButton';
import { TitleHeader } from '../components/TitleHeader';
import { ColorPickers } from '../components/ColorPickers';

export const promptCategories =[
  "basicPrompts",
  "personalityPrompts",
  "intentPrompts",
  "tonePrompts",
  "etiquettePrompts",
  "delimiters",
  "audiencePrompts",
  "formattingPrompts",
  "procedurePrompts",
  "inputSample",
  "outputSample",
  "builderPrompts"
] as const;
export type PromptCategory = typeof promptCategories[number];

export type Prompt = {
  prompt: string,
  title: string,
  id: string,
  type: PromptCategory,
  editing: boolean,
  isEdited: boolean
}

const promptBuilderRowMethods =[
  "edit",
  "delete",
] as const;
export type PromptBuilderRowMethods = typeof promptBuilderRowMethods[number];


export default function PromptBuilderList({ prompts, setPrompts, onReorder, handlePromptBuilderPromptClick }: {
  prompts: Prompt[],
  setPrompts: React.Dispatch<React.SetStateAction<Prompt[]>>,
  onReorder?: (items: Prompt[]) => void, // optional callback
  handlePromptBuilderPromptClick: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void
}) {

  const sensors = useSensors(useSensor(PointerSensor));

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
      newId = Date.now().toString();
    }
    newPrompts[index].isEdited = true;
    newPrompts[index].editing = false;
    newPrompts[index].prompt = prompt.prompt;
    newPrompts[index].id = newId;
    setPrompts(newPrompts);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={prompts} strategy={verticalListSortingStrategy}>
        {Array.from(prompts).map((prompt) => (
          <PromptBuilderSortableItem
            key={prompt.id}
            prompt={prompt}
            setPrompt={handleSetPrompt}
            handlePromptBuilderPromptClick={handlePromptBuilderPromptClick}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}

function onDoubleClick(fn: (e: React.MouseEvent<HTMLDivElement>) => any, delay = 250) {
  let clickTimeout: number | null = null;
  return (e: React.MouseEvent<HTMLDivElement>) => {
    if (clickTimeout) {
      clearTimeout(clickTimeout);
      clickTimeout = null;
      return fn(e); // execute on double-click
    } else {
      clickTimeout = setTimeout(() => {
        clickTimeout = null;
      }, delay);
    }
  };
}


function PromptBuilderSortableItem({ prompt, setPrompt, handlePromptBuilderPromptClick }: {prompt: Prompt, setPrompt: (p: Prompt) => void, handlePromptBuilderPromptClick: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) {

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

  const handleSaveTempPrompt = () => {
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
        className="pb-row-content-container"
      >
        {!prompt.editing &&
          <div
            className="pb-content"
            onClick={onDoubleClick(handlePromptBuilderPromptClick("edit", prompt))}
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

        <div
          className="pb-row-buttons-container"
        >
          {
            prompt.editing &&
            <button
              className="pb-row-button"
              onClick={handleSaveTempPrompt}
            >
              Save
            </button>
          }
          <div
            className="pb-row-button"
            onClick={handlePromptBuilderPromptClick("delete", prompt)}
          >
            {/* trash emoji */}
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

function StoredPromptItem({ prompt, setPrompt, handleStoredPromptClick }: {prompt: Prompt, setPrompt: (p: Prompt) => void, handleStoredPromptClick: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) {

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

  const handleSaveTempPrompt = () => {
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
        className="pb-row-content-container"
      >
        {!prompt.editing &&
          <div
            className="pb-content"
            onClick={onDoubleClick(handleStoredPromptClick("edit", prompt))}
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

        <div
          className="pb-row-buttons-container"
        >
          {
            prompt.editing &&
            <button
              className="pb-row-button"
              onClick={handleSaveTempPrompt}
            >
              Save
            </button>
          }
          <div
            className="pb-row-button"
            onClick={handleStoredPromptClick("delete", prompt)}
          >
            {/* trash emoji */}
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

export function PopupApp() {

  const [savedPrompts, setSavedPrompts] = React.useState<{[K in PromptCategory]: Prompt[]}>({
    basicPrompts: [] as Prompt[],
    personalityPrompts: [] as Prompt[],
    intentPrompts: [] as Prompt[],
    tonePrompts: [] as Prompt[],
    etiquettePrompts: [] as Prompt[],
    delimiters: [] as Prompt[],
    audiencePrompts: [] as Prompt[],
    formattingPrompts: [] as Prompt[],
    procedurePrompts: [] as Prompt[],
    inputSample: [] as Prompt[],
    outputSample: [] as Prompt[],
    builderPrompts: [] as Prompt[]
  });

  const inputLabels = ["mainPrompt"] as const;
  const [inputs, setInputs] = React.useState({
    mainPrompt: ""
  } as Record<typeof inputLabels[number], string>);

  const [promptBuilder, setPromptBuilder] = React.useState<Prompt[]>([{
    prompt: "",
    title: "",
    id: "",
    type: "basicPrompts",
    editing: false,
    isEdited: false
  }]);

  const [categorySelection, setCategorySelection] = React.useState<PromptCategory>("basicPrompts");
  const categorySelectionMemo = React.useMemo(() => categorySelection, [categorySelection]);


  useEffect(() => {
    const storedPrompts = localStorage.getItem("prompts");
    if (storedPrompts) {
      setSavedPrompts(JSON.parse(storedPrompts));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("prompts", JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  const handleSetCategorySelection = (category: PromptCategory) => {
    setCategorySelection(category);
  };

  const handlePatchSavedPrompts = (patch: Partial<typeof savedPrompts>) => {
    setSavedPrompts((prev) => ({ ...prev, ...patch }));
  };

  const handleSetSavedPrompts = (prompts: typeof savedPrompts) => {
    setSavedPrompts(prompts);
  }

  const handleAddBasicPrompts = (patch: typeof savedPrompts.basicPrompts[number]) => {
    handlePatchSavedPrompts({  basicPrompts: [...savedPrompts.basicPrompts, patch] });
  };

  const handleSavePrompt = (prompt: Prompt) => {
    const previousArray = savedPrompts[prompt.type] as Prompt[];
    const patch = {[prompt.type]: previousArray ? [...previousArray, prompt] : [ prompt]};
    handlePatchSavedPrompts(patch);
  }


  const handleSetInput = (key: keyof typeof inputs) => {
    return (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputs((prev) => ({ ...prev, [key]: e.target.value }));
    };
  };

  const clearInputs = (keys: (keyof typeof inputs)[]) => {
    setInputs((prev) => {
      const newInputs = { ...prev };
      keys.forEach((key) => {
        newInputs[key] = "";
      });
      return newInputs;
    });
  }
  const clearInput = (key: keyof typeof inputs) => {
    clearInputs([key]);
  }

  const handleCapturePrompt = (inputKey: keyof typeof inputs, promptStoreKey: PromptCategory) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert to get a prompt from user
    if (inputs[inputKey] === null || inputs[inputKey] === "") {
      alert("Please enter a prompt");
      return;
    }
    // alert to get a title from user
    const title = window.prompt("Enter a title for this prompt");
    if (title === null || title === "") {
      alert("Prompt not saved - Enter a title");
      return;
    }
    if (savedPrompts.basicPrompts.find((prompt) => prompt.title === title)) {
      alert("Prompt not saved - Title already exists");
      return;
    }

    // add prompt to prompts.basicPrompts
    const newPrompt = {
      title,
      prompt: inputs[inputKey],
      id: Date.now().toString(),
      type: promptStoreKey,
      editing: false,
      isEdited: false
    };
    handleSavePrompt(newPrompt);
    clearInput(inputKey);
  };

  const handleAddPromptToBuilder = (prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      if (promptBuilder.find((p) => p.id === prompt.id)) {
        alert("Prompt already in builder");
        return;
      }
      const newPrompt = Object.create(prompt);
      setPromptBuilder((prev) => [...prev, newPrompt]);
    };

  const handleRemovePromptFromBuilder = (prompt: Prompt) => {
    const choice = window.confirm("Would you like to remove this prompt?");
    if (choice === null) return;
    if (choice === false) return;
    const newPromptBuilder = Array.from(promptBuilder.filter((p) => p.id !== prompt.id));
    setPromptBuilder(newPromptBuilder);
  };

  const handleSetPromptToEditMode = (prompt: Prompt) => {
    // unset other prompts in edit mode
    const newPromptBuilder = Array.from(promptBuilder);
    newPromptBuilder.forEach((p) => p.editing = false);

    // set prompt to edit mode
    const index = newPromptBuilder.findIndex((p) => p.id === prompt.id);
    newPromptBuilder[index].editing = true;
    setPromptBuilder(newPromptBuilder);
  }

  const handleDeleteSavedPrompt = (prompt: Prompt) => {
    return (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      const choice = window.confirm("Would you like to delete this prompt?");
      if (choice === null) return;
      if (choice === false) return;
      const patch = {[prompt.type]: savedPrompts[prompt.type].filter((p) => p.id !== prompt.id)};
      handlePatchSavedPrompts(patch);
    }
  }

  const handlePromptBuilderPromptClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (method === null) return;
      if (method === "delete") {
        handleRemovePromptFromBuilder(prompt);
        return;
      } else if (method === "edit") {
        // edit prompt
        handleSetPromptToEditMode(prompt);
        return;
      }
    };

  const handleToggleOpenPrompt = () =>
    (e: React.MouseEvent<HTMLDivElement>) =>
    (e.target as HTMLDivElement).classList.contains("open")
      ? (e.target as HTMLDivElement).classList.remove("open")
      : (e.target as HTMLDivElement).classList.add("open");

  return (
    <div className="container">
      <div className="column">
        <TitleHeader/>

        <div className="flex-wrap-container">
          {promptCategories.map((category) => (
            <button
              key={category}
              className={category == categorySelection ? "button selected" : "button"}
              onClick={() => handleSetCategorySelection(category)}
            >
              <div>
                {category}
              </div>
            </button>
          ))}
        </div>

        <label htmlFor="prompt-input-main">
          Prompt
        </label>
        <div className="row">
          <textarea
            id="prompt-input-main"
            className="mp-text-input"
            placeholder="Enter prompt..."
            value={inputs.mainPrompt}
            onChange={handleSetInput("mainPrompt")}
          />

          <button
            className="button"
            onClick={handleCapturePrompt("mainPrompt", categorySelectionMemo)}
          >
            Save Prompt
          </button>
        </div>

        <div className="column">
          <div className="label">{categorySelection}</div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "6rem",
              maxHeight: "10rem",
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

        <div className="prompt-builder-container">
          <div className="column">
            <div className="label">Prompt Builder</div>
            <PromptBuilderList
              prompts={promptBuilder}
              setPrompts={setPromptBuilder}
              handlePromptBuilderPromptClick={handlePromptBuilderPromptClick}
            />
          </div>
        </div>


        <div
          style={{ display: "none" }}
          className="row"
        >
          <SignInButton />
          <PopoutButton />
        </div>

        <div
          style={{ display: "block" }}
          // style={{ display: "none" }}
          className="row"
        >
          <ColorPickers />
        </div>
      </div>
    </div>
  );
}
