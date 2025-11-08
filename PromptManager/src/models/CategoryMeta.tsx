import { AnyPromptCategory, PromptCategory } from "../popup/PopupApp";
export const CategoryMeta: {
  [key in AnyPromptCategory]: {
    label: string,
    info: string,
    color: string,
    icon: string,
    iconColor: string,
  }
} = {
  basicPrompts: {
    label: "Basic Prompts",
    info: "The most basic prompts to get started",
    color: "--var(--color-primary)",
    icon: "📝",
    iconColor: "--var(--color-secondary)",
  },
  personalityPrompts: {
    label: "Personality Prompts",
    info: "Prompts for specific personalities",
    color: "--var(--color-primary)",
    icon: "👥",
    iconColor: "--var(--color-secondary)",
  },
  intentPrompts: {
    label: "Intent Prompts",
    info: "Prompts for specific intents",
    color: "--var(--color-primary)",
    icon: "📍",
    iconColor: "--var(--color-secondary)",
  },
  tonePrompts: {
    label: "Tone Prompts",
    info: "Prompts for specific tones",
    color: "--var(--color-primary)",
    icon: "📣",
    iconColor: "--var(--color-secondary)",
  },
  etiquettePrompts: {
    label: "Etiquette Prompts",
    info: "Prompts for special considerations to take into account",
    color: "--var(--color-primary)",
    icon: "🤝",
    iconColor: "--var(--color-secondary)",
  },
  delimiters: {
    label: "Delimiters",
    info: "Symbols denoting special sections of the prompt",
    color: "--var(--color-primary)",
    icon: "𝌉",
    iconColor: "--var(--color-secondary)",
  },
  audiencePrompts: {
    label: "Audience Prompts",
    info: "Prompts for defining the target audience",
    color: "--var(--color-primary)",
    icon: "🎯",
    iconColor: "--var(--color-secondary)",
  },
  formattingPrompts: {
    label: "Formatting Prompts",
    info: "Prompts for formatting the output",
    color: "--var(--color-primary)",
    icon: "⎁",
    iconColor: "--var(--color-secondary)",
  },
  procedurePrompts: {
    label: "Procedure Prompts",
    info: "Prompts for defining a set of steps to take when responding",
    color: "--var(--color-primary)",
    icon: "🔢",
    iconColor: "--var(--color-secondary)",
  },
  inputSample: {
    label: "Input Sample",
    info: "Sample input to use when testing the prompt.",
    color: "--var(--color-primary)",
    icon: "📥",
    iconColor: "--var(--color-secondary)",
  },
  outputSample: {
    label: "Output Sample",
    info: "Sample output to use when testing the prompt.",
    color: "--var(--color-primary)",
    icon: "📤",
    iconColor: "--var(--color-secondary)",
  },
  builderPrompts: {
    label: "Builder Prompts",
    info: "Prompts for defining a set of steps to take when responding",
    color: "--var(--color-primary)",
    icon: "🏗️",
    iconColor: "--var(--color-secondary)",
  },
  search: {
    label: "Search",
    info: "Search for prompts",
    color: "--var(--color-primary)",
    icon: "🔍",
    iconColor: "--var(--color-secondary)",
  }
} as const;