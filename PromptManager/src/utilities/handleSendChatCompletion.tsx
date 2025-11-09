import { CompletionOptions, ReasoningEffortLevel, VerbosityLevel } from '../models/CompletionOptionType';
import { PreparedPrompt, Prompt } from '../popup/PopupApp';
import { sendPromptGetBlock } from './sendPromptGetBlock';

export type InclusionOptions = {
  temperature?: boolean,
  max_completion_tokens?: boolean,
  top_p?: boolean,
  verbosity?: boolean,
  reasoning_effort?: boolean
}

export const defaultInclusionOptions = {
  temperature: true,
  max_completion_tokens: true,
  top_p: true,
  verbosity: true,
  reasoning_effort: true,
} as  InclusionOptions

export type OutputObject = {content: string, success: boolean, error?: string};

export async function handleSendChatCompletion (
  prompt: PreparedPrompt,
  model: string,
  endpoint: any,
  completionOptions = {
    temperature: .7,
    max_completion_tokens: 500,
    top_p: 1,
    verbosity: "medium" as VerbosityLevel,
    reasoning_effort: "low" as ReasoningEffortLevel
  } as  CompletionOptions,
  bearerToken?: string,
  inclusionOptions?: InclusionOptions
) {

  let newInclusionOptions = {
    temperature: true,
    max_completion_tokens: true,
    top_p: true,
    verbosity: true,
    reasoning_effort: true
  }

  try {
    console.log("first try" );
    let response: Response = {} as Response;
    if ( handleSendChatCompletion.AlternateOptionsOnError.get(model) !== undefined ) {
      response = await sendPromptGetBlock(prompt, model, endpoint, completionOptions, bearerToken, handleSendChatCompletion.AlternateOptionsOnError.get(model));
    } else {
      response = await sendPromptGetBlock(prompt, model, endpoint, completionOptions, bearerToken);
    }
    if (!response.ok) {
      const data = await response.json();
      const errMsg = data.error.message;
      const errCode = data.error.code;
      const errParam = data.error.param;
      if (errCode == null) {
        if ( errMsg.includes("reasoning_effort")) {
          console.log("second try");
          newInclusionOptions.reasoning_effort = false;
          const previousOptionsForModel = handleSendChatCompletion.AlternateOptionsOnError.get(model);
          handleSendChatCompletion.AlternateOptionsOnError.set(model, {...(previousOptionsForModel || {}), reasoning_effort: false });
          response = await sendPromptGetBlock(prompt, model, endpoint, completionOptions, bearerToken, handleSendChatCompletion.AlternateOptionsOnError.get(model));
        }
      }
      if ( errCode === "unsupported_value" ) {
        if (errParam === "verbosity") {
          const legalValues = errMsg.split("Supported values are:")[1];
          console.log("legal value: ", legalValues);
          return {content: "Unsupported verbosity level. Please select one of the following: " + legalValues, success: false, error: "Unsupported verbosity level"};
        }
      }
    }
    const data = await response.json();
    return {
      content: data.choices[0].message.content as string,
      success: true
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      content: "Error",
      error: error,
      success: false
    };
  }

}

handleSendChatCompletion.AlternateOptionsOnError = new Map<string, InclusionOptions>();