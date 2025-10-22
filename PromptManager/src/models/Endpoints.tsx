import { AIProvider } from "../components/PromptTesting";

export type Endpoint = {
  url: string;
  provider: AIProvider,
  model: string
}

export const endpoints = {
  openai: {},
  anthropic: {},
  google: {},
  lmStudio: {
    default: {
      url: "http://127.0.0.1:1234/v1/chat/completions"
    },
  }
} as const;