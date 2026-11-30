import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

export const DAILY_WORD_COUNT_LIMITS = { min: 1, max: 10 } as const;

const DEFAULT_LEARNING_PREFERENCES = { dailyWordCount: 1 };

export const learningPreferencesSchema = z.object({
  dailyWordCount: z
    .number()
    .int()
    .min(DAILY_WORD_COUNT_LIMITS.min)
    .max(DAILY_WORD_COUNT_LIMITS.max)
    .catch(DEFAULT_LEARNING_PREFERENCES.dailyWordCount),
});

export type LearningPreferences = z.infer<typeof learningPreferencesSchema>;

export const learningPreferencesStore = createLocalStore<LearningPreferences>({
  key: "vocab:learning-preferences",
  schema: learningPreferencesSchema,
  fallback: DEFAULT_LEARNING_PREFERENCES,
});

export function useLearningPreferences(): LearningPreferences {
  return useLocalStore(learningPreferencesStore);
}

export function updateLearningPreferences(
  changes: Partial<LearningPreferences>
): void {
  learningPreferencesStore.write({
    ...learningPreferencesStore.read(),
    ...changes,
  });
}
