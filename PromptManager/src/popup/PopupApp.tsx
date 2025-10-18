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

export type Prompt = {
  prompt: string,
  title: string,
  id: string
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
  handlePromptBuilderPromptClick: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) {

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

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={prompts} strategy={verticalListSortingStrategy}>
        {prompts.map((prompt) => (
          <SortableItem
            key={prompt.id}
            prompt={prompt}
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


function SortableItem({ prompt, handlePromptBuilderPromptClick }: {prompt: Prompt, handlePromptBuilderPromptClick: (method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void}) {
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="row"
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
        className="row"
      >
        <div
          className="pb-content"
          onClick={onDoubleClick(handlePromptBuilderPromptClick("edit", prompt))}
        >
          {prompt.prompt}
        </div>
        <div
          className="pb-inline-icon"
          onClick={handlePromptBuilderPromptClick("delete", prompt)}
        >
          {/* trash emoji */}
          🗑
        </div>
      </div>
    </div>
  );
}

export function PopupApp() {

  const [prompts, setPrompts] = React.useState({
    basicPrompts: [] as Prompt[]
  });

  const inputLabels = ["mainPrompt"] as const;
  const [inputs, setInputs] = React.useState({
    mainPrompt: ""
  } as Record<typeof inputLabels[number], string>);

  const [promptBuilder, setPromptBuilder] = React.useState<Prompt[]>([{
    prompt: "",
    title: "",
    id: ""
  }]);

  useEffect(() => {
    const storedPrompts = localStorage.getItem("prompts");
    if (storedPrompts) {
      setPrompts(JSON.parse(storedPrompts));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("prompts", JSON.stringify(prompts));
  }, [prompts]);

  const reorderPromptBuilder = (prompt: Prompt) => {

  }

  const handleSetPrompts = (patch: Partial<typeof prompts>) => {
    setPrompts((prev) => ({ ...prev, ...patch }));
  };

  const handleAddBasicPrompts = (patch: typeof prompts.basicPrompts[number]) => {
    handleSetPrompts({  basicPrompts: [...prompts.basicPrompts, patch] });
  };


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

  const handleCapturePrompt = (key: keyof typeof inputs) =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert to get a prompt from user
    if (inputs[key] === null || inputs[key] === "") {
      alert("Please enter a prompt");
      return;
    }
    // alert to get a title from user
    const title = window.prompt("Enter a title for this prompt");
    if (title === null || title === "") {
      alert("Prompt not saved - Enter a title");
      return;
    }
    if (prompts.basicPrompts.find((prompt) => prompt.title === title)) {
      alert("Prompt not saved - Title already exists");
      return;
    }

    // add prompt to prompts.basicPrompts
    const newPrompt = {
      title,
      prompt: inputs[key],
      id: Date.now().toString()
    };
    handleAddBasicPrompts(newPrompt);
    clearInput(key);
  };

  const handleAddPromptToBuilder = (prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (promptBuilder.find((p) => p.id === prompt.id)) {
        alert("Prompt already in builder");
        return;
      }
      setPromptBuilder((prev) => [...prev, prompt]);
    };

  const handleRemovePromptFromBuilder = (prompt: Prompt) => {
    const choice = window.confirm("Would you like to remove this prompt?");
    if (choice === null) return;
    if (choice === false) return;
    const newPromptBuilder = Array.from(promptBuilder.filter((p) => p.id !== prompt.id));
    debugger;
    setPromptBuilder(newPromptBuilder);
  };

  const handlePromptBuilderPromptClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (method === null) return;
      if (method === "delete") {
        handleRemovePromptFromBuilder(prompt);
        return;
      } else if (method === "edit") {
        console.log("edit prompt");
        window.alert("edit prompt");
        return;
      }
    };

  return (
    <div className="container">

      <TitleHeader/>

      <label htmlFor="prompt-input-main">
        Prompt
        <textarea
          id="prompt-input-main"
          className="text-input"
          placeholder="Enter prompt..."
          value={inputs.mainPrompt}
          onChange={handleSetInput("mainPrompt")}
        />
      </label>

      <button
        className="button"
        onClick={handleCapturePrompt("mainPrompt")}
      >
        Save Prompt
      </button>

      <div className="column">
        <div className="label">Basic Prompts</div>
        {prompts.basicPrompts.map((prompt) => (
          <div
            key={prompt.id}
            className="row"
            onClick={handleAddPromptToBuilder(prompt)}
          >
            <div className="label">{prompt.title}</div>
            <div className="label">{prompt.prompt}</div>
          </div>
        ))}
      </div>

      <div className="prompt-builder-container">
        <div className="column">
          <div className="label">Prompt Builder</div>
          {
            // promptBuilder.map((prompt) => (
            //   <div key={prompt.id} className="row">
            //     {/* <div className="label">{prompt.title}</div> */}
            //     <div
            //       className="label"
            //       onClick={handlePromptBuilderPromptClick(prompt)}
            //     >
            //       {prompt.prompt}
            //     </div>
            //   </div>
            // ))
          }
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
        style={{ display: "none" }}
        className="row"
      >
        <ColorPickers />
      </div>
    </div>
  );
}
