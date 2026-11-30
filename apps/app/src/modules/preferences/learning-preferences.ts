import { z } from "zod";

export const LEARNING_PREFERENCES_KEY = "vocab:learning-preferences";
export const DAILY_WORD_COUNT_LIMITS = { min: 1, max: 10 } as const;

export const learningPreferencesSchema = z
  .object({
    dailyWordCount: z
      .number()
      .int()
      .min(DAILY_WORD_COUNT_LIMITS.min)
      .max(DAILY_WORD_COUNT_LIMITS.max),
  })
  .catch({ dailyWordCount: 1 });
