
const promptBuilderRowMethods =[
  "edit",
  "delete",
] as const;
export type PromptBuilderRowMethods = typeof promptBuilderRowMethods[number];

const savedPromptRowMethods =[
  "save",
  "edit",
  "delete",
  "xfer-testing-a",
  "xfer-testing-b",
  "copy"
] as const;
export type SavedPromptRowMethods = typeof savedPromptRowMethods[number];