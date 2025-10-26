
const promptBuilderRowMethods =[
  "copy",
  "edit",
  "delete",
  "xfer-testing-a",
  "xfer-testing-b",
] as const;
export type PromptBuilderMethods = typeof promptBuilderRowMethods[number];

const savedPromptRowMethods =[
  "save",
  "edit",
  "delete",
  "xfer-testing-a",
  "xfer-testing-b",
  "copy"
] as const;
export type SavedPromptRowMethods = typeof savedPromptRowMethods[number];