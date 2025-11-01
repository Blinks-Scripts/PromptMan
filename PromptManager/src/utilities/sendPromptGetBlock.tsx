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
export const sendPromptGetBlock = async (prompt: PreparedPrompt, model: string, endpoint: any, token?: string) => {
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

    const payload = {
      model,
      messages: [
        { role: "system",     content: systemPrompt },
        { role: "assistant",  content: initialPrompt },
        { role: "user",       content: prompt.prompt}
      ],
      temperature: 0.7,
      max_tokens: 500,
      stream: false
    }
    try {
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok ) {
        throw new Error('Network response was not ok');
      }
      if (!response.body) {
        throw new Error('No response body');
      }
      const data = await response.json();
      return data.choices[0].message.content as string;

    } catch (error) {
      if (error instanceof Error && error.message === 'Network response was not ok') {
        console.error('Network response was not ok', error);
      } else if (error instanceof Error && error.message === 'No response body') {
        console.error('No response body', error);
      } else {
        console.error('Error:', error);
      }
      return "Failed to retrieve message.";
    }
}