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
import { PromptLibraryDisplay } from "../components/PromptLibraryDisplay";
import { PromptTesting } from "../components/PromptTesting";
import { PromptBuilderSortableItem } from "../components/PromptBuilderSortableItem";
import { onDoubleClick } from '../utilities/onDoubleClick';
import PromptBuilderList from "../components/PromptBuilderList";
import type { PromptBuilderRowMethods, SavedPromptRowMethods } from "../models/PromptRowMethods";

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
  systemPrompt?: string | null,
  initalPrompt?: string | null,
  title: string,
  id: string,
  type: PromptCategory,
  editing: boolean,
  isEdited: boolean,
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

  const [mainPromptBuilderList, setMainPromptBuilderList] = React.useState<Prompt[]>([]);

  const [aPrompt, setAPrompt] = React.useState<Prompt[]>([]);
  const [bPrompt, setBPrompt] = React.useState<Prompt[]>([]);

  const handleSetAPrompt = (list: Prompt[]) => {
    setAPrompt(list);
  }

  const handleSetBPrompt = (prompt: Prompt[]) => {
    setBPrompt(prompt);
  }

  const [categorySelectionEnabled, setCategorySelectionEnabled] = React.useState(true);
  const [categorySelection, setCategorySelection] = React.useState<PromptCategory>("basicPrompts");
  const categorySelectionMemo = React.useMemo(() => categorySelection, [categorySelection]);


  useEffect(() => {
    const storedPrompts = localStorage.getItem("prompts");
    if (storedPrompts) {
      setSavedPrompts(JSON.parse(storedPrompts));
    }

    const builderPrompts = localStorage.getItem("builderPrompts");
    if (builderPrompts) {
      setMainPromptBuilderList(JSON.parse(builderPrompts).arr);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("prompts", JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  useEffect(() => {
    const arr = {arr: new Array(...mainPromptBuilderList)} as {arr: typeof mainPromptBuilderList};
    localStorage.setItem("builderPrompts", JSON.stringify(arr));
  }, [mainPromptBuilderList]);

  const handleSetCategorySelection = (category: PromptCategory) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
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
      prompt: inputs[inputKey].trim(),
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
      if (mainPromptBuilderList.find((p) => p.id === prompt.id)) {
        alert("Prompt already in builder");
        return;
      }
      const newPrompt = structuredClone(prompt);
      setMainPromptBuilderList((prev) => [...prev, newPrompt]);
    };

  const handleMainBuilderListRemovePromptFromList = (prompt: Prompt) => {
    const choice = window.confirm("Would you like to remove this prompt?");
    if (choice === null) return;
    if (choice === false) return;
    const newPromptBuilder = Array.from(mainPromptBuilderList.filter((p) => p.id !== prompt.id));
    setMainPromptBuilderList(newPromptBuilder);
  };

  const handleBuilderListRemovePromptFromList = (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>> | ((prompt: Prompt[]) => void), prompt: Prompt) => {
    const choice = window.confirm("Would you like to remove this prompt?");
    if (choice === null) return;
    if (choice === false) return;
    const newPromptBuilder = Array.from(list.filter((p) => p.id !== prompt.id));
    setList(newPromptBuilder);
  }

  const handleMainBuilderListSetPromptToEditMode = (prompt: Prompt) => {
    // unset other prompts in edit mode
    const newPromptBuilder = Array.from(mainPromptBuilderList);
    newPromptBuilder.forEach((p) => p.editing = false);

    // set prompt to edit mode
    const index = newPromptBuilder.findIndex((p) => p.id === prompt.id);
    newPromptBuilder[index].editing = true;
    setMainPromptBuilderList(newPromptBuilder);
  }

  const handleBuilderListSetPromptToEditMode = (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>> | ((prompt: Prompt[]) => void), prompt: Prompt) => {
    // unset other prompts in edit mode
    const newList = Array.from(list);
    newList.forEach((p) => p.editing = false);

    // set prompt to edit mode
    const index = newList.findIndex((p) => p.id === prompt.id);
    newList[index].editing = true;
    setList(newList);
  }

  const handleEditSavedPrompt = (prompt: Prompt) => {
    console.log("handleEditSavedPrompt");
    setCategorySelectionEnabled(false);
    // unset other prompts in edit mode
    const newList = Array.from(savedPrompts[categorySelection]);
    newList.forEach((p) => p.editing = false);
    console.log("prompt: ", prompt);
    console.log("newList: ", newList);
    // set prompt to edit mode
    const index = newList.findIndex((p) => p.id === prompt.id);
    newList[index].editing = true;
    console.log("prompt.editing should be true", newList[index].editing);
    const patch = {[categorySelection]: newList};
    handlePatchSavedPrompts(patch);
  }

  const handleUpdateSavedPrompt = (prompt: Prompt) => {
    setCategorySelectionEnabled(true);
    const newList = Array.from(savedPrompts[categorySelection]);
    const index = newList.findIndex((p) => p.id === prompt.id);
    prompt.editing = false;
    prompt.isEdited = true;
    newList[index] = prompt;
    const patch = {[categorySelection]: newList};
    handlePatchSavedPrompts(patch);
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

  const handleMainPromptBuilderAction = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (method === null) return;
      if (method === "delete") {
        handleMainBuilderListRemovePromptFromList(prompt);
        return;
      } else if (method === "edit") {
        // edit prompt
        handleMainBuilderListSetPromptToEditMode(prompt);
        return;
      }
    };

  const handleSavedPromptAction = (method: SavedPromptRowMethods, prompt: Prompt) => {
      console.log("handling saved prompt action");
      console.log(method);
      if (method === null) return;
      if (method === "delete") {
        handleDeleteSavedPrompt(prompt);
        return;
      } else if (method === "save") {
        // save prompt
        handleUpdateSavedPrompt(prompt);
        return;
      } else if (method === "edit") {
        // edit prompt
        debugger;
        handleEditSavedPrompt(prompt);
        return;
      }
    };


  const handlePromptBuilderListPromptClick = (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderRowMethods, prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      console.log("handlePromptBuilderListPromptClick");
      console.log(method);
      console.log(prompt);
      if (method === null) return;
      if (method === "delete") {
        handleBuilderListRemovePromptFromList(list, setList, prompt);
        return;
      } else if (method === "edit") {
        // edit prompt
        console.log("edit prompt");
        handleBuilderListSetPromptToEditMode(list, setList, prompt);
        return;
      }
  }

  const handleCopyMainPromptBuilderList = () =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const promptBuilderPrompt = mainPromptBuilderList.map((p) => p.prompt).join("\n\n").trim();
      navigator.clipboard.writeText(promptBuilderPrompt);
      alert("Copied to clipboard");
    }

  const handleCopyPromptBuilder = (list: Prompt[]) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const promptBuilderPrompt = list.map((p) => p.prompt).join("\n\n").trim();
      navigator.clipboard.writeText(promptBuilderPrompt);
      alert("Copied to clipboard");
    }

  const handleCopyToATesting = (list: Prompt[]) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
    // make a shallow copy of list
    const newList = list.map(item => ({ ...item }));
    handleSetAPrompt(newList);
  }

  const handleCopyToBTesting = (list: Prompt[]) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
    // make a shallow copy of list
    const newList = list.map(item => ({ ...item }));
    handleSetAPrompt(newList);
  }

  const copyToTesting = (list: Prompt[], side: "a" | "b") =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      // make a shallow copy of list
      console.log("copyToTesting");
      console.log(list);
      const newList = list.map(item => ({ ...item }));
      if (side === "a") {
        handleSetAPrompt(newList);
      } else {
        handleSetBPrompt(newList);
      }
    }

  return (
    <div className="container">
      <div className="column">
        <TitleHeader/>

        {/* prompt category buttons */}
        <div className="flex-wrap-container">
          {promptCategories.map((category) => (
            <button
              key={category}
              className={category == categorySelection ? "button selected" : "button"}
              onClick={handleSetCategorySelection(category)}
            >
              <div>
                {category}
              </div>
            </button>
          ))}
        </div>

        {/* new prompt */}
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

        {/* prompt library - selected category */}
        <PromptLibraryDisplay
          prompts={savedPrompts[categorySelectionMemo]}
          savedPrompts={savedPrompts}
          categorySelection={categorySelectionMemo}
          handleAddPromptToBuilder={handleAddPromptToBuilder}
          handleEditSavedPrompt={handleSavedPromptAction}
          handleDeleteSavedPrompt={handleDeleteSavedPrompt}
          handlePromptAction={handleSavedPromptAction}
        />

        {/* prompt builder */}
        <div className="prompt-builder-container">
          <div className="column">
            <div className="label">Prompt Builder</div>
            <PromptBuilderList
              prompts={mainPromptBuilderList}
              setPrompts={setMainPromptBuilderList}
              handlePromptBuilderPromptClick={handleMainPromptBuilderAction}
              idStr={"pb-main"}
            />
            <div>
              <button
                className="button"
                onClick={handleCopyMainPromptBuilderList()}
              >
                Copy Prompt Builder
              </button>
              <button
                className="button"
                onClick={copyToTesting(mainPromptBuilderList, "a")}
              >
                Copy to A Testing
              </button>
              <button
                className="button"
                onClick={copyToTesting(mainPromptBuilderList, "b")}
              >
                Copy to B Testing
              </button>
            </div>
          </div>
        </div>

        { /* prompt testing */}
        <div className="prompt-testing-container">
          <div className="column">
            <div className="label">Prompt Testing</div>
            <PromptTesting
              savedPrompts={savedPrompts}
              prompts={mainPromptBuilderList}
              aPrompt={aPrompt}
              setAPrompt={setAPrompt}
              bPrompt={bPrompt}
              setBPrompt={setBPrompt}
              handlePromptBuilderPromptClick={handlePromptBuilderListPromptClick}
              handleCopyPromptBuilder={handleCopyPromptBuilder}
            />
          </div>
        </div>

        {/* sign in / poput */}
        <div
          style={{ display: "none" }}
          className="row"
        >
          <SignInButton />
          <PopoutButton />
        </div>

        {/* color pickers */}
        <div
          // style={{ display: "block" }}
          style={{ display: "none" }}
          className="row"
        >
          <ColorPickers />
        </div>
      </div>
    </div>
  );
}
