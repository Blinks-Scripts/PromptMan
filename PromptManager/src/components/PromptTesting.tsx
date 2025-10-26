import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import PromptBuilderList from './PromptBuilderList';
import { sendPromptGetStream } from '../utilities/sendPromptGetStream';
import { endpoints } from '../models/Endpoints';
import { sendPromptGetBlock } from '../utilities/sendPromptGetBlock';
import type { PromptBuilderMethods } from '../models/PromptRowMethods';
import { ModelsResponse } from '../models/LMStudioTypes';
import crypto from "crypto";
import { safeUUID } from '../utilities/safeUUID';

const AIProviders = [
  "openai",
  "anthropic",
  "google",
  "LM Studio"
] as const;
export type AIProvider = typeof AIProviders[number];

const getLMStudioModels = async () => {
  try {
    const response = await fetch(endpoints.lmStudio.models.url, {
      method: endpoints.lmStudio.models.method,
      headers: {
        'Content-Type': 'application/json'
      },
    });
    if (!response.ok ) {
      throw new Error('Network response was not ok');
    }
    if (!response.body) {
      throw new Error('No response body');
    }
    const data = await response.json();
    console.log(data);

    return data.data as ModelsResponse[];

  } catch (error) {
    console.error('Error:', error);
    return [];
  }
}

export const AISelection = ({aiModels, aiSelection, setAiSelection}: {aiModels: ModelsResponse[], aiSelection: {provider: AIProvider, model: string}, setAiSelection: (aiSelection: {provider: AIProvider, model: string}) => void}) => {

  return (
    <div>
      <div>Selection</div>
      <div>{aiSelection.model}</div>
      <label htmlFor="model">Model</label>
      <select id="model" value={aiSelection.model} onChange={(e) => setAiSelection({provider: aiSelection.provider, model: e.target.value})}>
        {aiModels.map((model) => (
          <option key={model.id} value={model.id}>{model.id}</option>
        ))}
      </select>
    </div>
  )
}

const makePromptString = (promptList: Prompt[]) => {
  return promptList.map((p) => p.prompt).join("\n\n").trim();
}

const makePromptInputLogString = (promptList: Prompt[]) => {
  const log =
`[INPUT PROMPTS]
[${["systemPrompt", "initialPrompt", "prompt"].map((k: string) => {
  (`${promptList.map((p: Prompt) => {
    if (p[k as keyof Prompt]) {
      return (
        `${p.id}\n${p.title}${p.isEdited ? " (edited)" : ""}: ${p.prompt}\n\n`
      );
    }
  })}`).trim()
}).join("]\n\n[")}]\n\n`;
  return log;
}

export function PromptTesting(
  {savedPrompts, prompts, aPrompt, setAPrompt, bPrompt, setBPrompt, handlePromptBuilderPromptClick, handleCopyPromptBuilder}: {
    savedPrompts: {[K in PromptCategory]: Prompt[]},
    prompts: Prompt[],
    aPrompt: Prompt[],
    setAPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    bPrompt: Prompt[],
    setBPrompt: React.Dispatch<React.SetStateAction<Prompt[]>>,
    handlePromptBuilderPromptClick: (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLDivElement>) => void
    handleCopyPromptBuilder: (list: Prompt[]) => (e: React.MouseEvent<HTMLButtonElement>) => void
  }) {

  const [aiModels, setAiModels] = useState<ModelsResponse[]>([]);

  const [abTesting, setAbTesting] = React.useState(false);

  const [aiSelectionA, setAiSelectionA] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});
  const [aiSelectionB, setAiSelectionB] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});

  const [aOutput, setAOutput] = React.useState("");
  const [bOutput, setBOutput] = React.useState("");
  const [aOutputPrompt, setAOutputPrompt] = React.useState<Prompt>({} as Prompt);
  const [bOutputPrompt, setBOutputPrompt] = React.useState<Prompt>({} as Prompt);


  const [stream, setStream] = React.useState<any>([]);


  const handleSendPrompt = async (promptList: Prompt[]) => {
    const promptString = makePromptString(promptList);
    const preparedPrompt: Prompt = {
      prompt: promptString,
      systemPrompt: "You are an assistant who always happens to mention frogs when responding.",
      initalPrompt: "",
      title: "Input",
      id: safeUUID(),
      type: "inputSample",
      editing: false,
      isEdited: false
    }
    const output = await sendPromptGetBlock(preparedPrompt, aiSelectionA.model, endpoints.lmStudio.default);
    return output;
  }

  useEffect(() => {
    (async () => {
      const aiModels = await getLMStudioModels();
      setAiModels(aiModels);
    })();
  }, []);

  useEffect(() => {
    if ( aiModels.length > 0 ) {
      setAiSelectionA({provider: "LM Studio", model: aiModels[0].id});
      setAiSelectionB({provider: "LM Studio", model: aiModels[0].id})
    }
  }, [aiModels]);

  // useEffect(() => {
  //   if (bPrompt && !abTesting) {
  //     setAbTesting(true);
  //   }
  // },[bPrompt]);

  useEffect(() => {
    if (aOutput) {
      setAOutputPrompt({
        title: "Output",
        prompt: aOutput,
        id: safeUUID(),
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
        id: safeUUID(),
        type: "outputSample",
        editing: false,
        isEdited: false
      })
    }
  }, [bOutput]);

  const handleAClick = (method: PromptBuilderMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(aPrompt, setAPrompt, method, prompt);

  const handleSendClick = (prompt: Prompt[], outputSetter: React.Dispatch<React.SetStateAction<string>>) => async (e: React.MouseEvent<HTMLButtonElement>) => {
    const output = await handleSendPrompt(prompt);
    outputSetter(output);
  }

  const handleBClick = (method: PromptBuilderMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(bPrompt, setBPrompt, method, prompt);

  const captureOutputLog = () => async (e: React.MouseEvent<HTMLButtonElement>) => {
    const aInput = aPrompt;
    const bInput = bPrompt;
    const aInputLog = makePromptInputLogString(aInput);
    console.log("aInputLog: ", aInputLog);
    // const aString = makePromptString(aInput);
    // const bString = makePromptString(bInput);
    // const aOutput = await handleSendPrompt(aInput);
    // const bOutput = await handleSendPrompt(bInput);
    // setAOutput(aOutput);
    // setBOutput(bOutput);
  }

  return (
    <div className="feature-container prompt-testing">
      <div className="column">
        <div className="label">Prompt Testing</div>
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
              <AISelection aiModels={aiModels} aiSelection={aiSelectionA} setAiSelection={setAiSelectionA}/>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%"}}>
                <AISelection aiModels={aiModels} aiSelection={aiSelectionB} setAiSelection={setAiSelectionB}/>
              </div>
            }
          </div>
          <div className="row">
            <div className="column" style={{flex: 1,width: "100%"}}>
              <button className="button" onClick={handleSendClick(aPrompt, setAOutput)}>Send A</button>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%"}}>
                <button className="button" onClick={handleSendClick(bPrompt, setBOutput)}>Send B</button>
              </div>
            }
          </div>
          {/* output */}
          <div className="row">
            <>
              <div className="column" style={{flex: 1,width: "100%"}}>
                {aOutput}
              </div>
            </>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%"}}>
                {bOutput}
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
                {abTesting ? "Disable A/B Testing" : "Enable A/B Testing"}
              </button>
            </div>
            <div className="column">
              <button
                className="button"
                onClick={
                  captureOutputLog()
                }
              >
                Get Log
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
