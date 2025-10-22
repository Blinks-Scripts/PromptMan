import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Prompt, PromptCategory, promptCategories, PromptBuilderRowMethods } from '../popup/PopupApp';
import PromptBuilderList from './PromptBuilderList';
import { sendPromptGetStream } from '../utilities/sendPromptGetStream';
import { endpoints } from '../models/Endpoints';
import { sendPromptGetBlock } from '../utilities/sendPromptGetBlock';

const AIProviders = [
  "openai",
  "anthropic",
  "google"
] as const;
export type AIProvider = typeof AIProviders[number];

export const AISelection = ({aiSelection, setAiSelection}: {aiSelection: {provider: AIProvider, model: string}, setAiSelection: (aiSelection: {provider: AIProvider, model: string}) => void}) => {

  const AIProviderModels = {
    openai: [
      "gpt-3.5-turbo",
      "gpt-3.5-turbo-16k",
      "gpt-4",
      "gpt-4-32k"
    ] as const,
    anthropic: [
      "claude-v1",
      "claude-v1-100k"
    ] as const,
    google: [
      "gemini-1",
      "gemini-2.5"
    ] as const
  }[aiSelection.provider];

  return (
    <div>
      <div>Selection</div>
      <div>{aiSelection.provider}</div>
      <div>{aiSelection.model}</div>
      <label htmlFor="provider">Provider</label>
      <select id="provider" value={aiSelection.provider} onChange={(e) => setAiSelection({provider: e.target.value as AIProvider, model: aiSelection.model})}>
        {AIProviders.map((provider) => (
          <option key={provider} value={provider}>{provider}</option>
        ))}
      </select>
      <label htmlFor="model">Model</label>
      <select id="model" value={aiSelection.model} onChange={(e) => setAiSelection({provider: aiSelection.provider, model: e.target.value})}>
        {AIProviderModels.map((model) => (
          <option key={model} value={model}>{model}</option>
        ))}
      </select>
    </div>
  )
}

export function PromptTesting(
  {savedPrompts, prompts, aPrompt, setAPrompt, bPrompt, setBPrompt, handlePromptBuilderPromptClick, handleCopyPromptBuilder}: {
    savedPrompts: {[K in PromptCategory]: Prompt[]},
    prompts: Prompt[],
    aPrompt: Prompt[],
    setAPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    bPrompt: Prompt[],
    setBPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    handlePromptBuilderPromptClick: (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderRowMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void
    handleCopyPromptBuilder: (list: Prompt[]) => (e: React.MouseEvent<HTMLButtonElement>) => void
  }) {

  const [abTesting, setAbTesting] = React.useState(false);

  const [aiSelectionA, setAiSelectionA] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});
  const [aiSelectionB, setAiSelectionB] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});

  const [aOutput, setAOutput] = React.useState("");
  const [bOutput, setBOutput] = React.useState("");
  const [aOutputPrompt, setAOutputPrompt] = React.useState<Prompt>({} as Prompt);
  const [bOutputPrompt, setBOutputPrompt] = React.useState<Prompt>({} as Prompt);


  const [stream, setStream] = React.useState<any>([]);


  const handleSendTestPrompt = async () => {
    const aPromptString = aPrompt.map((p) => p.prompt).join("\n\n").trim();
    const aPromptPrepared: Prompt = {
      prompt: aPromptString,
      systemPrompt: "You are an assistant who always happens to mention frogs when responding.",
      initalPrompt: "",
      title: "Input",
      id: Date.now().toString(),
      type: "inputSample",
      editing: false,
      isEdited: false
    }
    const bPromptString = bPrompt.map((p) => p.prompt).join("\n\n").trim();
    const newAOutput = await sendPromptGetBlock(aPromptPrepared, endpoints.lmStudio.default);
    setAOutput(newAOutput);
  }

  useEffect(() => {
    handleSendTestPrompt();
  })

  useEffect(() => {
    if (bPrompt && !abTesting) {
      setAbTesting(true);
    }
  },[bPrompt]);

  useEffect(() => {
    if (aOutput) {
      setAOutputPrompt({
        title: "Output",
        prompt: aOutput,
        id: Date.now().toString(),
        type: "outputSample",
        editing: false,
        isEdited: false
      })
    }
  }, [aOutput]);

  useEffect(() => {
    if (bOutput) {
      setBOutputPrompt({
        title: "Output",
        prompt: bOutput,
        id: Date.now().toString(),
        type: "outputSample",
        editing: false,
        isEdited: false
      })
    }
  }, [bOutput]);

  const handleAClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(aPrompt, setAPrompt, method, prompt);


  const handleBClick = (method: PromptBuilderRowMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(bPrompt, setBPrompt, method, prompt);

  return (
    <div className="column">
      {/* input */}
      {stream}
      <div className="row">
        <div className="column" style={{flex: 1,width: "100%"}}>
          <PromptBuilderList
            prompts={aPrompt}
            setPrompts={setAPrompt}
            handlePromptBuilderPromptClick={handleAClick}
            idStr={"pb-a"}
          />
        </div>
        { abTesting &&
          <div className="column" style={{flex: 1,width: "100%"}}>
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
        <div className="column" style={{flex: 1,width: "100%"}}>
          <AISelection aiSelection={aiSelectionA} setAiSelection={setAiSelectionA}/>
        </div>
        { abTesting &&
          <div className="column" style={{flex: 1,width: "100%"}}>
            <AISelection aiSelection={aiSelectionB} setAiSelection={setAiSelectionB}/>
          </div>
        }
      </div>
      {/* output */}
      <div className="row">
        <div className="column" style={{flex: 1,width: "100%"}}>
          {aOutput}
        </div>
        { abTesting &&
          <div className="column" style={{flex: 1,width: "100%"}}>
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
