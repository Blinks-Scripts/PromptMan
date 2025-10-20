import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Prompt, PromptCategory, promptCategories, PromptBuilderRowMethods } from '../popup/PopupApp';
import PromptBuilderList from './PromptBuilderList';

export function PromptTesting(
  {savedPrompts, prompts, aPrompt, setAPrompt, bPrompt, setBPrompt, handlePromptBuilderPromptClick}: {
    savedPrompts: {[K in PromptCategory]: Prompt[]},
    prompts: Prompt[],
    aPrompt: Prompt[],
    setAPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    bPrompt: Prompt[],
    setBPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    handlePromptBuilderPromptClick: (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void
  }) {
  const [abTesting, setAbTesting] = React.useState(false);
  const [aModel, setAModel] = React.useState<Prompt[]>([]);
  const [bModel, setBModel] = React.useState<Prompt[]>([]);
  const [aOutput, setAOutput] = React.useState("");
  const [bOutput, setBOutput] = React.useState("");

  useEffect(() => {
    if (aPrompt && aPrompt.length > 0) {
      const newArray = Array.from(aPrompt);
      setAModel(newArray);
    }
  }, [aPrompt])

  useEffect(() => {
    if (bPrompt && bPrompt.length > 0) {
      if (!abTesting) {
        setAbTesting(true);
      }
      const newArray = Array.from(bPrompt);
      setBModel(newArray);
    }
  }, [bPrompt])

  const handleAClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(aPrompt, setAPrompt, method, prompt);


  const handleBClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>  (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
    handlePromptBuilderPromptClick(bModel, setBModel, method, prompt);
  }

  return (
    <div className="column">
      {/* input */}
      <div className="row">
        <div className="column">
          <PromptBuilderList
            prompts={aPrompt}
            setPrompts={setAPrompt}
            handlePromptBuilderPromptClick={handleAClick}
            idStr={"pb-a"}
          />
        </div>
        { abTesting &&
          <div className="column">
            <PromptBuilderList
              prompts={bPrompt}
              setPrompts={setBPrompt}
              handlePromptBuilderPromptClick={handleBClick}
              idStr={"pb-b"}
            />
          </div>
        }
      </div>
      {/* model */}
      <div className="row">
        <div className="column">
        </div>
        { abTesting &&
          <div className="column">
          </div>
        }
      </div>
      {/* output */}
      <div className="row">
        <div className="column">
        </div>
        { abTesting &&
          <div className="column">
          </div>
        }
      </div>
      {/* controls */}
      <div className="row">
        <div className="column">
          <button
            className="button"
            onClick={() => {
              setAbTesting(!abTesting);
            }}
          >
            {abTesting ? "Disable A/B Testing" : "Start Enable A/B Testing"}
          </button>
        </div>
      </div>

    </div>
  )
}
