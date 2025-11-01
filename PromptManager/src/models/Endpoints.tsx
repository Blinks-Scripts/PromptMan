export const AIProviders = [
  "OpenAI",
  "LM Studio"
] as const;
export type AIProvider = typeof AIProviders[number];

export type Endpoint = {
  url: string;
  provider: AIProvider,
  model: string
}

export type Endpoints = {
  [key in AIProvider]: {
    default: Endpoint,
    models: Endpoint
  }
}


export const endpoints = {
  "OpenAI": {
    models: {
      url: "https://api.openai.com/v1/models",
      method: "GET"
    },
    default: {
      url: "https://api.openai.com/v1/chat/completions",
      method: "POST"
    }
  },
  "LM Studio": {
    default: {
      url: "http://127.0.0.1:1234/v1/chat/completions",
      method: "POST"
    },
    models: {
      url: "http://127.0.0.1:1234/v1/models",
      method: "GET"
    }
  }
} as const;