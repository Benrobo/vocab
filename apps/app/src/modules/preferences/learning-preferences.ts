import { z } from "zod";
import {
  VOCABULARY_LEVEL_LABELS,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";

export const LEARNING_PREFERENCES_KEY = "vocab:learning-preferences";
export const DAILY_WORD_COUNT_LIMITS = { min: 1, max: 10 } as const;
export const LEARNING_LEVEL_LABELS = {
  ...VOCABULARY_LEVEL_LABELS,
  mix: "Mix",
} as const;

export const learningPreferencesSchema = z
  .object({
    dailyWordCount: z
      .number()
      .int()
      .min(DAILY_WORD_COUNT_LIMITS.min)
      .max(DAILY_WORD_COUNT_LIMITS.max),
    level: z.enum([...VOCABULARY_LEVELS, "mix"]).catch("mix"),
  })
  .catch({ dailyWordCount: 1, level: "mix" });

export type LearningPreferences = z.infer<typeof learningPreferencesSchema>;

export type LearningLevel = LearningPreferences["level"];
