
const promptBuilderRowMethods =[
  "edit",
  "delete",
] as const;
export type PromptBuilderRowMethods = typeof promptBuilderRowMethods[number];

const savedPromptRowMethods =[
  "save",
  "edit",
  "delete",
] as const;
export type SavedPromptRowMethods = typeof savedPromptRowMethods[number];