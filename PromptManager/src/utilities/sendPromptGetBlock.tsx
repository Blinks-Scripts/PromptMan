import { CompletionOptions, ReasoningEffortLevel, VerbosityLevel } from '../models/CompletionOptionType';
import { PreparedPrompt, Prompt } from '../popup/PopupApp';

/**
 * 🧠 TL;DR
 * ✅ Works fine as-is for streaming side effects (React pattern).
 * ⚠️ Not awaitable or testable from the outside.
 * 💡 If you ever need to await it, make sendPrompt itself async and return the Promise.
 * @param prompt
 * @param endpoint
 * @param streamSetter
 */
export const sendPromptGetBlock = async (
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
  inclusionOptions?: {
    temperature?: boolean,
    max_completion_tokens?: boolean,
    top_p?: boolean,
    verbosity?: boolean,
    reasoning_effort?: boolean
  }
) => {
    // must pass 'null' to bypass a default prompt
    const systemPrompt = prompt.systemPrompt
      ? prompt.systemPrompt
      : prompt.systemPrompt === null
        ? ""
        : "You are a helpful assistant.";

    // must pass 'null' to bypass a default prompt
    const initialPrompt = prompt.assistantPrompt
      ? prompt.assistantPrompt
      : prompt.assistantPrompt === null
        ? ""
        : "I am a helpful assistant.";

    let sendableOptions = structuredClone(completionOptions);
    if (inclusionOptions) {
      for (const key in inclusionOptions) {
        if (!inclusionOptions[key as keyof CompletionOptions]) {
          delete sendableOptions[key as keyof CompletionOptions];
        }
      }
    }

    console.log("sendable options: ", sendableOptions);

    const payload = {
      model,
      messages: [
        { role: "system",     content: systemPrompt },
        { role: "assistant",  content: initialPrompt },
        { role: "user",       content: prompt.prompt}
      ],
      ...sendableOptions,
      stream: false
    }
    try {
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${bearerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      return response;
    } catch (error) {
      throw error;
    }
}