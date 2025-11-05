export const verbosityLevels = ["low", "medium", "high"] as const;
export const reasoningEffortLevels = ["minimal", "low", "medium", "high"] as const;
export type VerbosityLevel = typeof verbosityLevels[number];
export type ReasoningEffortLevel = typeof reasoningEffortLevels[number];
export const topPRange = [
  0.1,
  0.2,
  0.3,
  0.4,
  0.5,
  0.6,
  0.7,
  0.8,
  0.9,
  1.0
] as const;
export type TopPValue = typeof topPRange[number]
export const temperatureRange = [
  0.1,
  0.2,
  0.3,
  0.4,
  0.5,
  0.6,
  0.7,
  0.8,
  0.9,
  1.0,
  1.1,
  1.2,
  1.3,
  1.4,
  1.5,
  1.6,
  1.7,
  1.8,
  1.9,
  2.0
] as const;
export type TemperatureValue = typeof temperatureRange[number]

export const maxCompletionTokensRange = [
  50,
  100,
  150,
  200,
  250,
  300,
  350,
  400,
  450,
  500,
  750,
  1000,
  1500,
  2000,
  2500,
  3000,
  3500,
  4000,
  4500,
  5000,
  7500,
  10000,
  15000,
  20000,
  25000,
  30000
] as const;
export type MaxCompletionTokensValue = typeof maxCompletionTokensRange[number];

export type CompletionOptions = {
  temperature: TemperatureValue,
  max_completion_tokens: MaxCompletionTokensValue,
  top_p: TopPValue,
  verbosity: VerbosityLevel,
  reasoning_effort: ReasoningEffortLevel
}