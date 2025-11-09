import { Prompt } from "../popup/PopupApp"


export const roleValues = {
  system: 0,
  assistant: 1,
  user: 2
}

export const sortPromptListByRole = (prompts: Prompt[]) => {
  return Array.from(prompts).sort((a, b) => roleValues[a.role] - roleValues[b.role])
}