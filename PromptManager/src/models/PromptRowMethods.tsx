
const promptBuilderRowMethods =[
  "copy",
  "edit",
  "delete", // delete prompt
  "clear", // clear all prompts from builder
  "save",
  "xfer-testing-a",
  "xfer-testing-b",
  "set-role-system",
  "set-role-assistant",
  "set-role-user"
] as const;
export type PromptBuilderMethods = typeof promptBuilderRowMethods[number];

const savedPromptRowMethods =[
  "copy",
  "save",
  "edit",
  "delete",
  "xfer-testing-a",
  "xfer-testing-b",
  "set-role-system",
  "set-role-assistant",
  "set-role-user"
] as const;
export type SavedPromptRowMethods = typeof savedPromptRowMethods[number];