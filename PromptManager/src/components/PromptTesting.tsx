import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { PreparedPrompt, Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import PromptBuilderList from './PromptBuilderList';
import { sendPromptGetStream } from '../utilities/sendPromptGetStream';
import { endpoints } from '../models/Endpoints';
import { sendPromptGetBlock } from '../utilities/sendPromptGetBlock';
import type { PromptBuilderMethods } from '../models/PromptRowMethods';
import { ModelsResponse } from '../models/LMStudioTypes';
import crypto from "crypto";
import { safeUUID } from '../utilities/safeUUID';
import { ButtonBorderWrapper } from './ButtonBorderWrapper';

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
      <label className='feature-label' htmlFor="model">Select Model</label>
      <ButtonBorderWrapper>
        <select className="button" id="model" value={aiSelection.model} onChange={(e) => setAiSelection({provider: aiSelection.provider, model: e.target.value})}>
          {aiModels.map((model) => (
            <option key={model.id} value={model.id}>{model.id}</option>
          ))}
        </select>
      </ButtonBorderWrapper>
    </div>
  )
}

const makePromptString = (promptList: Prompt[]) => {
  const sysPrompts = promptList.filter((p) => p.role == "system").map((p) => p.prompt).join("\n\n").trim();
  const asstPrompts = promptList.filter((p) => p.role == "assistant").map((p) => p.prompt).join("\n\n").trim();
  const mainPrompts = promptList.filter((p) => p.role == "user").map((p) => p.prompt).join("\n\n").trim();
  return {
    systemPrompt: sysPrompts,
    assistantPrompt: asstPrompts,
    userPrompt: mainPrompts
  }
}

const makePromptInputLogString = (promptList: Prompt[]) => {
  console.log("Prompt list: ", promptList);
  const log =
`[INPUT PROMPTS]
${(() => {
  const systemPrompts = promptList.filter((p) => p.role == "system");
  const assistantPrompts = promptList.filter((p) => p.role == "assistant");
  const mainPrompts = promptList.filter((p) => p.role == "user");
  console.log("System prompts: ", systemPrompts);
  console.log("Inital prompts: ", assistantPrompts);
  console.log("Main prompts: ", mainPrompts);
  return [systemPrompts, assistantPrompts, mainPrompts].map((p, index) => {
    return `[${["SYS", "ASST", "MAIN"][index]} PRMPTS]\n______________________\n
${p.map((p) => {
      return `[${p.id}\n${p.title}${p.isEdited ? " (edited)" : ""}: ${p.prompt}]\n______________________\n`;
    }).join("\n")}\n\n`
  })
})()}

[CONCATENATION]
${(() => {
  const concatenations = makePromptString(promptList)
  const systemCat = `System:\n${concatenations.systemPrompt}`;
  const assistantCat = `Assistant:\n${concatenations.assistantPrompt}`;
  const mainCat = `Main:\n${concatenations.userPrompt}`;
  return [systemCat, assistantCat, mainCat].join("\n\n");
})()}
`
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
    handlePromptBuilderPromptClick: (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => void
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
    const {userPrompt, systemPrompt, assistantPrompt} = makePromptString(promptList);
    const preparedPrompt: PreparedPrompt = {
      prompt: userPrompt,
      systemPrompt,
      assistantPrompt,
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
        isEdited: false,
        role: "assistant",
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
        isEdited: false,
        role: "assistant",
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

  const captureOutputLog = () => (e: React.MouseEvent<HTMLButtonElement>) => {
    let logId = safeUUID();
    let log = `[[LOG ID]]\n${logId}\n`;
    const aInput = aPrompt;
    const bInput = bPrompt;
    const aInputLog = `[[PROMPT A]]\n${makePromptInputLogString(aInput)}`;
    const aModelLog = `\n[[MODEL]]\n${aiSelectionA.model}\n`;
    const aOutputLog = `\n[OUTPUT]\n${aOutput}\n`;
    console.log("aLog:\n", aInputLog + aModelLog + aOutputLog);
    log += aInputLog + aModelLog + aOutputLog;
    if (abTesting) {
      const bInputLog = `\n[[PROMPT B]]\n${makePromptInputLogString(bInput)}`;
      const bModelLog = `\n[[MODEL]]\n${aiSelectionB.model}\n`;
      const bOutputLog = `\n[OUTPUT]\n${bOutput}\n`;
      console.log("bLog:\n", bInputLog + bModelLog + bOutputLog);
      log += bInputLog + bModelLog + bOutputLog;
    }
    const blob = new Blob([log], {type: "text/plain"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "log.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="feature-container prompt-testing">
      <div className="pt-label">Prompt Testing</div>
      <div className="column">
        <div className="column" style={{padding: "0rem"}}>
          {/* input */}
          {stream}
          <div className="row" style={{alignContent: "flex-start"}}>
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem"}}>
              <PromptBuilderList
                prompts={aPrompt}
                setPrompts={setAPrompt}
                handlePromptBuilderPromptClick={handleAClick}
                idStr={"pb-a"}
              />
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0rem"}}>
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
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem"}}>
              <AISelection aiModels={aiModels} aiSelection={aiSelectionA} setAiSelection={setAiSelectionA}/>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0rem"}}>
                <AISelection aiModels={aiModels} aiSelection={aiSelectionB} setAiSelection={setAiSelectionB}/>
              </div>
            }
          </div>
          <div className="row">
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem"}}>
              <ButtonBorderWrapper>
                <button className="button" onClick={handleSendClick(aPrompt, setAOutput)}>Send A</button>
              </ButtonBorderWrapper>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0rem"}}>
                <ButtonBorderWrapper>
                  <button className="button" onClick={handleSendClick(bPrompt, setBOutput)}>Send B</button>
                </ButtonBorderWrapper>
              </div>
            }
          </div>
          {/* output */}
          <div className="row">
            <>
              <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem"}}>
                {aOutput}
              </div>
            </>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0rem"}}>
                {bOutput}
              </div>
            }
          </div>
          {/* controls */}
          <div className="row">
            <div className="column">
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={() => {
                    setAbTesting(!abTesting);
                  }}
                >
                  {abTesting ? "Disable A/B Testing" : "Enable A/B Testing"}
                </button>
              </ButtonBorderWrapper>
            </div>
            <div className="column">
              <ButtonBorderWrapper>
                <button
                  className="button"
                  onClick={
                    captureOutputLog()
                  }
                >
                  Get Log
                </button>
              </ButtonBorderWrapper>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
