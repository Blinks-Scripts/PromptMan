import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { PreparedPrompt, Prompt, PromptCategory, promptCategories } from '../popup/PopupApp';
import PromptBuilderList from './PromptBuilderList';
import { sendPromptGetStream } from '../utilities/sendPromptGetStream';
import { AIProvider, AIProviders, endpoints } from '../models/Endpoints';
import { sendPromptGetBlock } from '../utilities/sendPromptGetBlock';
import type { PromptBuilderMethods } from '../models/PromptRowMethods';
import { ModelsResponse } from '../models/LMStudioTypes';
import crypto from "crypto";
import { safeUUID } from '../utilities/safeUUID';
import { ButtonBorderWrapper } from './ButtonBorderWrapper';
import { CompletionOptions, maxCompletionTokensRange, MaxCompletionTokensValue, ReasoningEffortLevel, reasoningEffortLevels, temperatureRange, TemperatureValue, VerbosityLevel, verbosityLevels } from '../models/CompletionOptionType';
import { handleSendChatCompletion, OutputObject } from '../utilities/handleSendChatCompletion';
import { useAuth } from '../common/AuthContext';

const getLMStudioModels = async (TOKEN?: string) => {
  const headers = {
    'Authorization': `Bearer ${TOKEN ?? ""}`,
    'Content-Type': 'application/json'
  };

  try {
    const response = await fetch(endpoints["LM Studio"].models.url, {
      method: endpoints["LM Studio"].models.method,
      headers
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
    return [] as ModelsResponse[];
  }
}

const getOpenAIModels = async (token: string) => {
  try {
    const response = await fetch(endpoints["OpenAI"].models.url, {
      method: endpoints["OpenAI"].models.method,
      headers: {
        'Authorization': `Bearer ${token}`,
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
    console.log(data.data);
    return data.data as ModelsResponse[];

  } catch (error) {
    console.error('Error:', error);
    return [] as ModelsResponse[];
  }
}

export const AIProviderSelection = ({aiProviders, aiProvider, handleSetAiProvider, side}: {aiProviders: AIProvider[], aiProvider: AIProvider, handleSetAiProvider: (side: "a" | "b") => (e: React.ChangeEvent<HTMLSelectElement>) => void, side: "a" | "b"}) => {
  return (
    <div>
      <label className='feature-label' htmlFor="model">Select Provider</label>
      <ButtonBorderWrapper>
        <select className="button" id="model" value={aiProvider} onChange={handleSetAiProvider(side)}>
          {aiProviders.map((provider) => (
            <option key={provider} value={provider}>{provider}</option>
          ))}
        </select>
      </ButtonBorderWrapper>
    </div>
  )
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

export const Slider = ({ min, max, step, onChange, initialValue }: { min: number; max: number; step: number; onChange?: (value: number) => void; initialValue?: number }) => {
  const [value, setValue] = useState(initialValue ?? min);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("Slider value: ", e.target.value);
    const newValue = Number(e.target.value);
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        style={{
          width: '100%',
          cursor: 'pointer',
          accentColor: '#007bff',
        }}
      />
      <div style={{ textAlign: 'center', marginTop: 4, fontSize: 14 }}>
        {value}
      </div>
    </div>
  );
}

export function DiscreteSlider({ values, onChange, initialIndex = 0 }: { values: string[], onChange?: (value: string) => void, initialIndex?: number }) {
  const [index, setIndex] = useState(initialIndex);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newIndex = Number(e.target.value);
    setIndex(newIndex);
    onChange?.(values[newIndex]);
  };

  return (
    <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    }}>
      <input
        type="range"
        min={0}
        max={values.length - 1}
        step={1}
        value={index}
        onChange={handleChange}
        style={{
          width: '100%',
          cursor: 'pointer',
          accentColor: '#007bff',
        }}
      />
      <div style={{ marginTop: 8, fontSize: 14 }}>
        {values[index]}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
          fontSize: 12,
          color: '#666',
        }}
      >
        {values.map((v, i) => {
          if (i % 2 === 1 && i !== values.length - 1) return null;
          return (
            <span key={i} style={{ flex: 1, transform: "rotate(-75deg)" }}>{v}</span>
          );
        })}
      </div>
    </div>
  );
}

export function SegmentedSelector({ options, onChange, initialValue }: { options: string[], onChange?: (value: string) => void, initialValue?: string }) {
  const [selected, setSelected] = useState(initialValue ?? options[0]);

  const handleSelect = (value: string) => {
    setSelected(value);
    onChange?.(value);
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        border: '1px solid #ccc',
        borderRadius: '8px',
        overflow: 'hidden',
        background: '#f8f8f8',
      }}
    >
      {options.map((opt) => {
        const isActive = opt === selected;
        return (
          <button
            key={opt}
            onClick={() => handleSelect(opt)}
            style={{
              flex: 1,
              padding: '6px 12px',
              border: 'none',
              background: isActive ? '#007bff' : 'transparent',
              color: isActive ? '#fff' : '#333',
              cursor: 'pointer',
              fontSize: 14,
              transition: 'background 0.2s, color 0.2s',
            }}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}


export const TemperatureSlider = ({options, handleSetOptions}: {options: CompletionOptions, handleSetOptions: (options: Partial<CompletionOptions>) => void}) => {
  return (
    <div>
      <label className='feature-label' htmlFor="temperature">Temperature</label>
      <Slider min={temperatureRange[0]} max={temperatureRange[temperatureRange.length - 1]} step={0.1} onChange={(temp) => handleSetOptions({temperature: temp as TemperatureValue})} initialValue={options.temperature} />
    </div>
  );
}

export const MaxTokensSlider = ({options, handleSetOptions}: {options: CompletionOptions, handleSetOptions: (options: Partial<CompletionOptions>) => void}) => {
  const handleOnChange = (tokens: string) => {
    const tokensInt = parseInt(tokens) as MaxCompletionTokensValue;
    handleSetOptions({max_completion_tokens: tokensInt});
  };
  return (
    <div className="max0token-slider-container" style={{ width: "100%"}}>
      <label className='feature-label' htmlFor="max_completion_tokens">Max Completion Tokens</label>
      <DiscreteSlider values={maxCompletionTokensRange.map((v) => v.toString())} onChange={handleOnChange} />
    </div>
  );
}

const VerbositySelector = ({options, handleSetOptions}: {options: CompletionOptions, handleSetOptions: (options: Partial<CompletionOptions>) => void}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <label className='feature-label' htmlFor="verbosity">Verbosity</label>
      <SegmentedSelector options={verbosityLevels.map((v) => v.toString())} onChange={(value) => handleSetOptions({verbosity: value as VerbosityLevel})} />
    </div>
  );
}

const ReasoningEffortSelector = ({options, handleSetOptions}: {options: CompletionOptions, handleSetOptions: (options: Partial<CompletionOptions>) => void}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <label className='feature-label' htmlFor="reasoning_effort">Reasoning Effort</label>
      <SegmentedSelector options={reasoningEffortLevels.map((v) => v.toString())} onChange={(value) => handleSetOptions({reasoning_effort: value as ReasoningEffortLevel})} />
    </div>
  );
}

export const CompletionOptionControls = ({options, handleSetOptions }: {options: CompletionOptions, handleSetOptions: (options: Partial<CompletionOptions>) => void}) => {

  return (
    <div className="column">
      <TemperatureSlider options={options} handleSetOptions={handleSetOptions} />
      <MaxTokensSlider options={options} handleSetOptions={handleSetOptions} />
      <div style={{ display: "flex", marginTop: "1rem", flexDirection: "row", flexWrap: "wrap", gap: "1rem", justifyContent: "space-between" }}>
        <VerbositySelector options={options} handleSetOptions={handleSetOptions} />
        <ReasoningEffortSelector options={options} handleSetOptions={handleSetOptions} />
      </div>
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
    handlePromptBuilderPromptClick: (list: Prompt[], setList: React.Dispatch<React.SetStateAction<Prompt[]>>, method: PromptBuilderMethods, prompt: Prompt) => (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => void
    handleCopyPromptBuilder: (list: Prompt[]) => (e: React.MouseEvent<HTMLButtonElement>) => void
  }) {

  const [aiProviderA, setAiProviderA] = useState<AIProvider>("OpenAI");
  const [aiProviderB, setAiProviderB] = useState<AIProvider>("OpenAI");

  const [aiModelsA, setAiModelsA] = useState<ModelsResponse[]>([]);
  const [aiModelsB, setAiModelsB] = useState<ModelsResponse[]>([]);

  const [abTesting, setAbTesting] = React.useState(false);

  const [aiSelectionA, setAiSelectionA] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});
  const [aiSelectionB, setAiSelectionB] = React.useState({provider: "openai" as AIProvider, model: "gpt-3.5-turbo"});

  const [completionOptionsA, setCompletionOptionsA] = React.useState<CompletionOptions>({
    temperature: 0.7,
    max_completion_tokens: 500,
    top_p: 0.1,
    verbosity: "medium",
    reasoning_effort: "low"
  });
  const [completionOptionsB, setCompletionOptionsB] = React.useState<CompletionOptions>({
    temperature: 0.7,
    max_completion_tokens: 500,
    top_p: 0.1,
    verbosity: "medium",
    reasoning_effort: "low"
  });

  const [aOutput, setAOutput] = React.useState<OutputObject>({content: "", success: true});
  const [bOutput, setBOutput] = React.useState<OutputObject>({content: "", success: true});

  const [aOutputPrompt, setAOutputPrompt] = React.useState<Prompt>({} as Prompt);
  const [bOutputPrompt, setBOutputPrompt] = React.useState<Prompt>({} as Prompt);

  const [stream, setStream] = React.useState<any>([]);

  const { api } = useAuth();

  const handletSetCompletionOptionsA = (optionsPatch: Partial<CompletionOptions>) => {
    console.log("optionsPatch: ", optionsPatch);
    setCompletionOptionsA({...completionOptionsA, ...optionsPatch});
  }

  const handleSetCompletionOptionsB = (optionsPatch: Partial<CompletionOptions>) => {
    setCompletionOptionsB({...completionOptionsB, ...optionsPatch});
  }

  const handleSendPrompt = async (promptList: Prompt[], side: "a" | "b") => {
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
    const params = {
      a: [preparedPrompt, aiSelectionA.model, endpoints[aiSelectionA.provider as AIProvider].default, completionOptionsA, api[aiSelectionA.provider].token as string] as const,
      b: [preparedPrompt, aiSelectionB.model, endpoints[aiSelectionB.provider as AIProvider].default, completionOptionsB, api[aiSelectionB.provider].token as string] as const
    };
    const output = await handleSendChatCompletion(...params[side]);
    if (output.success === undefined) {
      throw new Error("output.success is undefined, unexpected function exit.");
    }
    return output;
  }

  const getModels = async (aiProvider: AIProvider) => {
    const TOKEN = api[aiProvider].token;
    console.log("TOKEN: ", TOKEN);
    if (aiProvider === "LM Studio") {
      return await getLMStudioModels(TOKEN as string);
    } else if ( aiProvider === "OpenAI" ) {
      return await getOpenAIModels(TOKEN as string);
    }
  }

  const getAndSetAModels = async () => {
    const aiModelsA = await getModels(aiProviderA);
    setAiModelsA(aiModelsA ?? []);
  };

  const getAndSetBModels = async () => {
    const aiModelsB = await getModels(aiProviderB);
    setAiModelsB(aiModelsB ?? []);
  };

  useEffect(() => {
    getAndSetAModels();
    getAndSetBModels();
  }, []);

  useEffect(() => {
    if (aiProviderA === "LM Studio") {
      getAndSetAModels();
    }
    if (aiProviderB === "LM Studio") {
      getAndSetBModels();
    }
  }, [api['LM Studio'].token]);

  useEffect(() => {
    if (aiProviderA === "OpenAI") {
      getAndSetAModels();
    }
    if (aiProviderB === "OpenAI") {
      getAndSetBModels();
    }
  }, [api['OpenAI'].token]);

  useEffect(() => {
    getAndSetAModels();
  }, [aiProviderA]);

  useEffect(() => {
    getAndSetBModels();
  }, [aiProviderB]);

  useEffect(() => {
    if ( aiModelsA.length > 0 ) {
      setAiSelectionA({provider: aiProviderA, model: aiModelsA[0].id});
    }
  }, [aiModelsA]);

  useEffect(() => {
    if ( aiModelsB.length > 0 ) {
      setAiSelectionB({provider: aiProviderB, model: aiModelsB[0].id});
    }
  }, [aiModelsB]);

  useEffect(() => {
    if ( aiModelsA.length > 0 ) {
      getAndSetAModels();
    }
  }, [aiProviderA]);

  useEffect(() => {
    if ( aiModelsB.length > 0 ) {
      getAndSetBModels();
    }
  }, [aiProviderB]);

  useEffect(() => {
    if (aOutput) {
      setAOutputPrompt({
        title: "Output",
        prompt: aOutput.content,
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
        prompt: bOutput.content,
        id: safeUUID(),
        type: "outputSample",
        editing: false,
        isEdited: false,
        role: "assistant",
      })
    }
  }, [bOutput]);

  useEffect(() => {
    console.log("completionOptionsA.temperature: ", completionOptionsA.temperature);
  }, [completionOptionsA.temperature]);

  const handleSelectProvider = (side: "a" | "b") =>
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const provider = e.target.value as AIProvider;
      console.log("Provider: ", provider);
      if (side === "a") setAiProviderA(provider);
      if (side === "b") setAiProviderB(provider);
    }

  const handleAClick = (method: PromptBuilderMethods, prompt: Prompt) =>
    handlePromptBuilderPromptClick(aPrompt, setAPrompt, method, prompt);

  const handleSendClick = (prompt: Prompt[], outputSetter: React.Dispatch<React.SetStateAction<OutputObject>>, side: "a" | "b") => async (e: React.MouseEvent<HTMLButtonElement>) => {
    const output = (await handleSendPrompt(prompt, side)) as OutputObject;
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

  const handleSetAPrompt = (list: Prompt[]) => {
    setAPrompt(list);
  }

  const handleSetBPrompt = (list: Prompt[]) => {
    setBPrompt(list);
  }

  const handleTransferTestPrompt = (from: "a" | "b", to: "a" | "b") => (e: React.MouseEvent<HTMLButtonElement>) => {
    const fromList = from === "a" ? aPrompt : bPrompt;
    const newToList = structuredClone(fromList);
    newToList.forEach((p) => {
      p.editing = false;
      p.id = safeUUID();
    });
    if (to === "a") {
      setAPrompt(newToList);
    } else {
      setBPrompt(newToList);
    }
  }

  return (
    <div className="feature-container prompt-testing">
      <div className="row" style={{alignItems: "flex-start"}}>
        <div className="pt-label">Prompt Testing</div>
      </div>
      <div className="column" style={{paddingLeft: "0rem"}}>
        <div className="column" style={{padding: "0rem"}}>
          {/* input */}
          {stream}
          <div className="row" style={{alignContent: "flex-start", alignItems: "start", marginRight: "0.5rem"}}>
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem"}}>
              <ButtonBorderWrapper style={{ width: "min-content", alignSelf: "end"}}>
                <button
                  className="button"
                  onClick={handleTransferTestPrompt("a", "b")}
                  disabled={aPrompt.length === 0}
                >
                  A=&gt;B
                </button>
              </ButtonBorderWrapper>
              <PromptBuilderList
                prompts={aPrompt}
                setPrompts={setAPrompt}
                handlePromptBuilderPromptClick={handleAClick}
                idStr={"pb-a"}
              />
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem"}}>
                <ButtonBorderWrapper style={{ width: "min-content", alignSelf: "start"}}>
                  <button
                    className="button"
                    onClick={handleTransferTestPrompt("b", "a")}
                    disabled={bPrompt.length === 0}
                  >
                    A&lt;=B
                  </button>
                </ButtonBorderWrapper>
                <PromptBuilderList
                  prompts={bPrompt}
                  setPrompts={setBPrompt}
                  handlePromptBuilderPromptClick={handleBClick}
                  idStr={"pb-b"}
                />
              </div>
            }
          </div>
          {/* AI Provider */}
          <div className="row">
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem", paddingRight: "0rem"}}>
              <AIProviderSelection aiProviders={AIProviders as any} aiProvider={aiProviderA} handleSetAiProvider={handleSelectProvider} side="a"/>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem"}}>
                <AIProviderSelection aiProviders={AIProviders as any} aiProvider={aiProviderB} handleSetAiProvider={handleSelectProvider} side="b"/>
              </div>
            }
          </div>

          {/* model */}
          <div className="row">
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem", paddingRight: "0rem"}}>
              <AISelection aiModels={aiModelsA} aiSelection={aiSelectionA} setAiSelection={setAiSelectionA}/>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem"}}>
                <AISelection aiModels={aiModelsB} aiSelection={aiSelectionB} setAiSelection={setAiSelectionB}/>
              </div>
            }
          </div>
          <div className="row">
            <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem", paddingRight: "0rem"}}>
              <ButtonBorderWrapper>
                <button className="button" onClick={handleSendClick(aPrompt, setAOutput, "a")}>Send A</button>
              </ButtonBorderWrapper>
            </div>
            { abTesting &&
              <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem"}}>
                <ButtonBorderWrapper>
                  <button className="button" onClick={handleSendClick(bPrompt, setBOutput, "b")}>Send B</button>
                </ButtonBorderWrapper>
              </div>
            }
          </div>

          <div className="row">
            <CompletionOptionControls options={completionOptionsA} handleSetOptions={handletSetCompletionOptionsA}/>
            {
              abTesting &&
              <CompletionOptionControls options={completionOptionsB} handleSetOptions={handleSetCompletionOptionsB}/>
            }
          </div>

          {/* output */}
          <div className="row">
            <>
              {
                aOutput.success &&
                <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem", paddingRight: "0rem"}}>
                  {aOutput.content}
                </div>
              } {
                !aOutput.success &&
                <div className="column" style={{flex: 1,width: "100%", paddingLeft: "0rem", paddingRight: "0rem", justifyContent: "center", textAlign: "center"}}>
                  Error
                </div>
              }
            </>
            { abTesting &&
              <>
                {
                  bOutput.success &&
                  <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem"}}>
                    {bOutput.content}
                  </div>
                } {
                  !bOutput.success &&
                  <div className="column" style={{flex: 1,width: "100%", paddingRight: "0.5rem", justifyContent: "center", textAlign: "center"}}>
                    Error
                  </div>
                }
              </>
            }
          </div>
          {/* controls */}
          <div className="row">
            <div className="column" style={{paddingLeft: "0rem", paddingRight: "0rem"}}>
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
            <div className="column" style={{flex: 1, width: "100%", paddingRight: "0.5rem"}}>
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
