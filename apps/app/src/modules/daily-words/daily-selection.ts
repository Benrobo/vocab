import { z } from "zod";
import { createLocalStore } from "@/lib/local-store";
import {
  learningPreferencesStore,
  updateLearningPreferences,
} from "@/modules/preferences/learning-preferences";

export const dailySelectionSchema = z.strictObject({
  utcDay: z.iso.date(),
  wordIds: z.array(z.string().min(1)).min(1),
});

export type DailySelection = z.infer<typeof dailySelectionSchema>;

export const dailySelectionStore = createLocalStore<DailySelection | null>({
  key: "vocab:daily-selection",
  schema: dailySelectionSchema.nullable(),
  fallback: null,
});

export function changeDailyWordCount(dailyWordCount: number): void {
  if (dailyWordCount === learningPreferencesStore.read().dailyWordCount) {
    return;
  }

  updateLearningPreferences({ dailyWordCount });
  dailySelectionStore.reset();
}
