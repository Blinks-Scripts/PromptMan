import React from 'react';
import { AIProvider } from "../components/PromptTesting";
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
export const sendPromptGetStream = (prompt: PreparedPrompt, endpoint: any, streamSetter: (...args: any) => void) => {
  (async () => {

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
      model: "qwen2.5-14b-instruct",
      messages: [
        { role: "system",     content: systemPrompt },
        { role: "assistant",  content: initialPrompt },
        { role: "user",       content: prompt       }
      ],
      temperature: 0.7,
      max_tokens: -1,
      stream: true
    }
    try {
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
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
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        streamSetter(decoder.decode(value, { stream: true }));
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'Network response was not ok') {
        console.error('Network response was not ok', error);
      } else if (error instanceof Error && error.message === 'No response body') {
        console.error('No response body', error);
      } else {
        console.error('Error:', error);
      }
    }
  })();
}