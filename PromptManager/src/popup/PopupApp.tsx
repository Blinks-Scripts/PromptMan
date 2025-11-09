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
import type { PromptBuilderMethods, SavedPromptRowMethods } from "../models/PromptRowMethods";
import { PromptSearchDisplay } from "../components/PromptSearchDisplay";
import { PromptBuilder } from "../components/PromptBuilder";
import { CSVImporter } from "../components/FileImport";
import crypto from "crypto";
import { safeUUID } from "../utilities/safeUUID";
import { search } from "webextension-polyfill";
import { CSVExporter } from "../components/FileExport";
import { ButtonBorderWrapper } from "../components/ButtonBorderWrapper";
import { SettingsModal } from "../components/SettingsModal";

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
  "search" // i dont think this is needed anymore
] as const;

export type PromptCategory = typeof promptCategories[number];

export const promptCategoriesSpecial = [
  "builderPrompts"
] as const;

export const anyPromptCategories = [...promptCategories, ...promptCategoriesSpecial];

export type PromptCategorySpecial = typeof promptCategoriesSpecial[number];

export type AnyPromptCategory = PromptCategory | PromptCategorySpecial;

export type BuilderPrompts = {title: string, id: string, prompts: Prompt[]};

export const pormptCategoryLabels = {
  basicPrompts: "Basic",
  personalityPrompts: "Personality",
  intentPrompts: "Intent",
  tonePrompts: "Tone",
  etiquettePrompts: "Etiquette",
  delimiters: "Delimiters",
  audiencePrompts: "Audience",
  formattingPrompts: "Formatting",
  procedurePrompts: "Procedure",
  inputSample: "Input Sample",
  outputSample: "Output Sample",
  builderPrompts: "Builder",
  search: "Search"
}


const promptKeys = [
  "prompt",
  "role",
  "title",
  "id",
  "type",
  "editing",
  "isEdited"
] as const;
export type PromptKey = typeof promptKeys[number];


export const promptRoles = [
  "user",
  "system",
  "assistant"
] as const;

export type PromptRole = typeof promptRoles[number];

export type Prompt = {
  prompt: string,
  role: PromptRole,
  title: string,
  id: string,
  type: PromptCategory,
  editing: boolean,
  isEdited: boolean,
}

export type PreparedPrompt = {
  prompt: string,
  systemPrompt: string | null,
  assistantPrompt: string | null,
  title: string,
  id: string,
  type: PromptCategory,
  editing: boolean,
  isEdited: boolean,
}

export type PromptLibrary = {[K in PromptCategory]: Prompt[]} & {[K in PromptCategorySpecial]: BuilderPrompts[]};

function StoredPromptItem({ prompt, setPrompt, handleStoredPromptClick }: {prompt: Prompt, setPrompt: (p: Prompt) => void, handleStoredPromptClick: (method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) {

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
            <ButtonBorderWrapper>
              <button
                className="button"
                onClick={handleSaveTempPrompt}
              >
                Save
              </button>
            </ButtonBorderWrapper>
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

const SearchField = ({handleSearch}: {handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void}) => {
  return (
    <div className="row">
      <input
        className="sf-text-input"
        type="text"
        placeholder="Search..."
        onChange={handleSearch}
      />
    </div>
  );
}

function similarity(a: string, b: string) {
  a = a.toLowerCase();
  b = b.toLowerCase();

  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  const longerLength = longer.length;
  if (longerLength === 0) return 1.0;

  const editDist = (a: string, b: string) => {
    const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = i - 1;
      dp[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const temp = dp[j];
        dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
        prev = temp;
      }
    }
    return dp[b.length];
  };

  return (longerLength - editDist(longer, shorter)) / longerLength;
}


export function PopupApp() {
  const [settingsModalOpen, setSettingsModalOpen] = React.useState(false);

  const openSettingsModal = () => {
    setSettingsModalOpen(true);
  };

  const closeSettingsModal = () => {
    setSettingsModalOpen(false);
  };


  const [fileData, setFileData] = React.useState<any[]>([]);
  const handleSetFileData = (data: any[]) => {
    setFileData(data);
  }
  useEffect(() => {
    console.log("fileData: ", fileData);
    if (fileData.length > 0) {
      fileData.map((item: Partial<Prompt>) => {
        const newPrompt = {
          title: item.title,
          prompt: item.prompt,
          id: safeUUID(),
          type: item.type,
          role: (item.role ?? "user") as PromptRole,
          editing: false,
          isEdited: false
        }
        handlePatchSavedPrompts({[item.type as PromptCategory]: [...savedPrompts[item.type as PromptCategory], newPrompt]});
      })
      setFileData([]);
    }
  }, [fileData]);

  const [savedPrompts, setSavedPrompts] = React.useState<PromptLibrary>({
    basicPrompts:       [] as Prompt[],
    personalityPrompts: [] as Prompt[],
    intentPrompts:      [] as Prompt[],
    tonePrompts:        [] as Prompt[],
    etiquettePrompts:   [] as Prompt[],
    delimiters:         [] as Prompt[],
    audiencePrompts:    [] as Prompt[],
    formattingPrompts:  [] as Prompt[],
    procedurePrompts:   [] as Prompt[],
    inputSample:        [] as Prompt[],
    outputSample:       [] as Prompt[],
    builderPrompts:     [] as BuilderPrompts[],
    search:             [] as Prompt[]
  });

  const inputLabels = ["mainPrompt"] as const;
  const [inputCategorySelection, setInputCategorySelection] = React.useState<AnyPromptCategory>("basicPrompts");
  const handleSetInputCategorySelection = () => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value as PromptCategory;
    console.log("category: ", category);
    setInputCategorySelection(category);
  }

  const [inputs, setInputs] = React.useState({
    mainPrompt: ""
  } as Record<typeof inputLabels[number], string>);

  const [mainPromptBuilderList, setMainPromptBuilderList] = React.useState<Prompt[]>([]);

  const [aPrompt, setAPrompt] = React.useState<Prompt[]>([]);
  const [bPrompt, setBPrompt] = React.useState<Prompt[]>([]);

  const [searchTerm, setSearchTerm] = React.useState("");
  const [filteredPrompts, setFilteredPrompts] = React.useState<Prompt[]>([]);
  const [searchFieldOpen, setSearchFieldOpen] = React.useState(false);

  const handleSetAPrompt = (list: Prompt[]) => {
    setAPrompt(list);
  }

  const handleSetBPrompt = (prompt: Prompt[]) => {
    setBPrompt(prompt);
  }

  const [categorySelectionEnabled, setCategorySelectionEnabled] = React.useState(true);
  const [categorySelection, setCategorySelection] = React.useState<AnyPromptCategory>("basicPrompts");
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

    const openFullPage = () => {
      const url = chrome.runtime.getURL('popup.html?full=true');
      if (!window.location.search.includes('full=true')) {
        chrome.tabs.create({ url });
      }
    };

    openFullPage();
  }, []);

  useEffect(() => {
    localStorage.setItem("prompts", JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  useEffect(() => {
    handleSearch(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    const arr = {arr: new Array(...mainPromptBuilderList)} as {arr: typeof mainPromptBuilderList};
    localStorage.setItem("builderPrompts", JSON.stringify(arr));
  }, [mainPromptBuilderList]);

  const handleSetCategorySelection = (category: AnyPromptCategory) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
    setCategorySelection(category);
  };

  const handlePatchSavedPrompts = (patch: Partial<typeof savedPrompts>) => {
    console.log("incoming patch: ", patch);
    // remove any prompts with the same id already in the object
    console.log("new saved prompts: ", { ...savedPrompts, ...patch });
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
    const patch = {[prompt.type]: previousArray ? [...previousArray, prompt] : [prompt]};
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

  const handleCapturePrompt = (inputKey: keyof typeof inputs, promptStoreKey: AnyPromptCategory) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (promptStoreKey =="builderPrompts") {
      console.error("handleCapturePrompt: promptStoreKey is builderPrompts. Not implemented yet");
      return;
    }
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
      id: safeUUID(),
      type: promptStoreKey,
      editing: false,
      isEdited: false,
      role: "user" as PromptRole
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
      newPrompt.editing = false;
      setMainPromptBuilderList((prev) => [...prev, newPrompt]);
    };

  const handleAddBuilderPromptToBuilder = (prompt: Prompt[]) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      setMainPromptBuilderList((prev) => [...prev, ...prompt]);
    }

  const handleReplacePromptInBuilder = (prompt: Prompt[]) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      setMainPromptBuilderList(prompt);
    }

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
    // unset other prompts in edit mode
    if (categorySelectionMemo === "builderPrompts") return;
    let newList = Array.from(savedPrompts[categorySelectionMemo]);
    newList.forEach((p) => p.editing = false);
    console.log("prompt: ", prompt);
    console.log("newList: ", newList);
    // set prompt to edit mode
    const index = newList.findIndex((p) => p.id === prompt.id);
    newList[index].editing = true;
    handlePatchSavedPrompts({[categorySelectionMemo]: newList});
  }

  const handleUpdateSavedPrompt = (prompt: Prompt) => {
    setCategorySelectionEnabled(true);
    if (categorySelection === "builderPrompts") return;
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

  const handleClearMainPromptBuilderList = () => {
    const choice = window.confirm("Would you like to clear the builder?");
    if (choice === null) return;
    if (choice === false) return;
    setMainPromptBuilderList([]);
  }

  const handleSavePromptBuilderAsNewPrompt = () => {
    const newTitle = window.prompt("Enter a title for this prompt");
    if (newTitle === null || newTitle === "") {
      alert("Prompt not saved - Enter a title");
      return;
    }
    if (savedPrompts.builderPrompts.find((prompt) => prompt.title === newTitle)) {
      alert("Prompt not saved - Title already exists");
      return;
    }
    // add current builder prompts to prompts.builderPrompts
    const newBuilderPrompt: BuilderPrompts = {
      title: newTitle,
      id: safeUUID(),
      prompts: Array.from(mainPromptBuilderList)
    };
    setSavedPrompts((prev) => ({
      ...prev,
      builderPrompts: [...prev.builderPrompts, newBuilderPrompt],
    }));

  }

  const handleMainPromptBuilderAction = (method: PromptBuilderMethods, prompt?: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
      e.preventDefault();
      if (method === null) return;
      if (method === "delete" && prompt !== undefined) {
        handleMainBuilderListRemovePromptFromList(prompt);
        return;
      } else if (method === "clear") {
        handleClearMainPromptBuilderList();
        return;
      } else if (method === "edit" && prompt !== undefined) {
        // edit prompt
        handleMainBuilderListSetPromptToEditMode(prompt);
        return;
      } else if (method === "copy") {
        handleCopyMainPromptBuilderList();
        return;
      } else if (method === "save") {
        handleSavePromptBuilderAsNewPrompt();
      } else if (method === "xfer-testing-a") {
        copyToTesting(mainPromptBuilderList, "a");
        return;
      } else if (method === "xfer-testing-b") {
        copyToTesting(mainPromptBuilderList, "b");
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
        console.log("edit prompt: ", prompt);
        handleEditSavedPrompt(prompt);
        return;
      } else if (method === "xfer-testing-a") {
        addToTesting(prompt, "a");
        return;
      } else if (method === "xfer-testing-b") {
        addToTesting(prompt, "b");
        return;
      } else if (method === "copy") {

      }
    };

  const handleClearList = (setList: React.Dispatch<React.SetStateAction<Prompt[]>>) => {
    setList([]);
  }

  const handlePromptBuilderListPromptClick = (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderMethods, prompt: Prompt) =>
    (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      e.preventDefault();
      console.log("handlePromptBuilderListPromptClick");
      console.log(method);
      console.log(prompt);
      if (method === null) return;
      if (method === "delete") {
        handleBuilderListRemovePromptFromList(list, setList, prompt);
        return;
      } else if (method === "clear") {
        handleClearList(setList);
        return;
      } else if (method === "edit") {
        // edit prompt
        console.log("edit prompt");
        handleBuilderListSetPromptToEditMode(list, setList, prompt);
        return;
      }
  }

  const handleCopyMainPromptBuilderList = () => {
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

  // Copy a builder prompt to an A/B testing field
  const copyToTesting = (list: Prompt[], side: "a" | "b") => {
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

    const addToTesting = (prompt: Prompt, side: "a" | "b") => {
      const newPrompt = structuredClone(prompt);
      if (side === "a") {
        handleSetAPrompt([...aPrompt, newPrompt]);
      } else {
        handleSetBPrompt([...bPrompt, newPrompt]);
      }
    }

    const handleSetSearchTerm = () =>(e: React.ChangeEvent<HTMLInputElement>) => {
      let searchTerm = e.target.value;
      console.log(searchTerm);
      setFilteredPrompts([]);
      setSearchTerm(searchTerm);
    };

    const handleSearch = (searchTerm: string) => {
      console.log("handleSearch");
      console.log(searchTerm);
      promptCategories.forEach((category) => {
        const filteredPrompts =
          savedPrompts[category].filter((prompt) => {
            const title = prompt.title.toLowerCase();
            const body = prompt.prompt.toLowerCase();
            const term = searchTerm.trim().toLowerCase();
            const subTerms = term.split(" ");
            const numSubTerms = subTerms.length;
            const titleSubTermWeight = 3;
            let subTermHits = 0;
            subTerms.forEach((subTerm) => {
              if (title.includes(subTerm)) {
                subTermHits += titleSubTermWeight;
              }
              const bodyOccurrences = body.split(subTerm).length - 1;
              subTermHits += bodyOccurrences;
            });



            return (
              title.includes(term) ||
              body.includes(term) ||
              subTermHits >= numSubTerms * 2 || // fuzzy match
              similarity(title, term) > 0.8 ||   // fuzzy match
              similarity(body, term) > 0.8
            );
          });
        console.log("filteredPrompts: ", filteredPrompts);
        setFilteredPrompts((prev: Prompt[]) => [...prev, ...filteredPrompts]);
      })

    };

    const handleOpenSearchField = () => {
      setSearchFieldOpen(true);
    };

    const handleCloseSearchField = () => {
      setSearchFieldOpen(false);
    };



  return (
    <div className="container" style={{padding: 0}}>
      <div className="column">
        {/* settings modal */}
        {
          settingsModalOpen &&
          <SettingsModal
            closeSettingsModal={closeSettingsModal}
          />
        }
        {/* title header */}
        <TitleHeader
          openSettingsModal={openSettingsModal}
        />
        {/* prompt search */}
        { searchFieldOpen &&
          <div className="feature-container prompt-search">
            {
              searchFieldOpen &&
              <>
                <SearchField
                  handleSearch={handleSetSearchTerm()}
                />
                <ButtonBorderWrapper>
                  <button className="button" onClick={handleCloseSearchField} >
                    Close Search
                  </button>
                </ButtonBorderWrapper>
                <PromptSearchDisplay
                  prompts={filteredPrompts}
                  categorySelection={categorySelectionMemo}
                  handleAddPromptToBuilder={handleAddPromptToBuilder}
                  handleEditSavedPrompt={handleSavedPromptAction}
                  handleDeleteSavedPrompt={handleDeleteSavedPrompt}
                  handlePromptAction={handleSavedPromptAction}
                />
              </>
            }
          </div>
        }
        {/* prompt library - selected category */}
        {
          !searchFieldOpen &&
          <PromptLibraryDisplay
            prompts={savedPrompts[categorySelectionMemo]}
            savedPrompts={savedPrompts}
            categorySelection={categorySelectionMemo}
            handleAddPromptToBuilder={handleAddPromptToBuilder}
            handleReplacePromptInBuilder={handleReplacePromptInBuilder}
            handleAddBuilderPromptToBuilder={handleAddBuilderPromptToBuilder}
            handleEditSavedPrompt={handleSavedPromptAction}
            handleDeleteSavedPrompt={handleDeleteSavedPrompt}
            handlePromptAction={handleSavedPromptAction}
            handleSetCategorySelection={handleSetCategorySelection}
          >
            <div className="row" style={{justifyContent: "flex-start"}}>
              {
                !searchFieldOpen &&
                <ButtonBorderWrapper>
                  <button className="button" onClick={handleOpenSearchField} >
                    Search
                  </button>
                </ButtonBorderWrapper>
              }
              <CSVImporter {...{data: fileData, handleSetData: handleSetFileData}}/>
              <CSVExporter {...{data: savedPrompts}}/>
            </div>
          </PromptLibraryDisplay>
        }
      </div>

      {/* Right Side */}
      <div className="column">

        {/* prompt builder */}
        <PromptBuilder
          prompts={mainPromptBuilderList}
          setPrompts={setMainPromptBuilderList}
          handlePromptAction={handleMainPromptBuilderAction}
        >
          <>
            {/* new prompt */}
            <label className="feature-label" htmlFor="prompt-input-main">
              New Prompt
            </label>
            <div className="row">
              <textarea
                id="prompt-input-main"
                className="mp-text-input"
                placeholder="Enter prompt..."
                value={inputs.mainPrompt}
                onChange={handleSetInput("mainPrompt")}
              />
              <div className="column"
                style={{
                  width: "25%",
                  paddingTop: "0rem",
                  paddingBottom: "0rem",
                  alignItems: "flex-end",
                  alignSelf: "start",
                }}
              >
                <label htmlFor="prompt-input-category">
                  Category
                </label>
                <ButtonBorderWrapper >
                  <select
                    id="prompt-input-category"
                    value={inputCategorySelection}
                    className="button"
                    onChange={handleSetInputCategorySelection()}
                    >
                    {promptCategories.map((category) => {
                      return (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      );
                    })}
                  </select>
                </ButtonBorderWrapper>
                <ButtonBorderWrapper>
                  <button
                    className="button"
                    onClick={handleCapturePrompt("mainPrompt", inputCategorySelection)}
                  >
                    Save Prompt
                  </button>
                </ButtonBorderWrapper>
              </div>
            </div>
          </>
        </PromptBuilder>

        { /* prompt testing */}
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
