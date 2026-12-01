import { z } from "zod";
import { storage } from "@/lib/storage";
import {
  LEARNING_PREFERENCES_KEY,
  type LearningPreferences,
  learningPreferencesSchema,
} from "@/modules/preferences/learning-preferences";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";
import { vocabularyLibrary } from "@/modules/vocabulary/vocabulary-library";
import { type Dayjs, dayjs, toUtcDay } from "@/utils/date";

export const DAILY_SELECTION_KEY = "vocab:daily-selection";

export const dailySelectionSchema = z
  .object({
    utcDay: z.iso.date(),
    wordIds: z.array(z.string()),
    remainingWordIds: z.array(z.string()),
  })
  .nullable()
  .catch(null);

type DailySelection = z.infer<typeof dailySelectionSchema>;

export function loadDailyWords(now: Dayjs = dayjs()): VocabularyWord[] {
  const utcDay = toUtcDay(now);
  const selection = readDailySelection();
  const savedWords = findWords(selection?.wordIds ?? []);

  if (
    selection?.utcDay === utcDay &&
    savedWords.length === selection.wordIds.length
  ) {
    return savedWords;
  }

  const words = pickRandomWords();
  const wordIds = words.map((word) => word.id);

  saveDailySelection({ utcDay, wordIds, remainingWordIds: wordIds });

  return words;
}

export function saveForTomorrow(
  preferences: LearningPreferences,
  now: Dayjs = dayjs()
): void {
  loadDailyWords(now);
  storage.set(LEARNING_PREFERENCES_KEY, preferences);
}

export function readDailySelection(): DailySelection {
  return dailySelectionSchema.parse(storage.get(DAILY_SELECTION_KEY));
}

export function saveDailySelection(selection: DailySelection): void {
  storage.set(DAILY_SELECTION_KEY, selection);
}

export function findWords(wordIds: readonly string[]): VocabularyWord[] {
  return wordIds.flatMap(
    (wordId) => vocabularyLibrary.find((word) => word.id === wordId) ?? []
  );
}

function pickRandomWords(): VocabularyWord[] {
  const { dailyWordCount, level } = learningPreferencesSchema.parse(
    storage.get(LEARNING_PREFERENCES_KEY)
  );
  const words = vocabularyLibrary.filter(
    (word) => level === "mix" || word.level === level
  );
  const wordCount = Math.min(dailyWordCount, words.length);
  const pickedWords = new Set<VocabularyWord>();

  while (pickedWords.size < wordCount) {
    const pickIndex = Math.floor(Math.random() * words.length);
    const word = words[pickIndex];

    if (word) {
      pickedWords.add(word);
    }
  }

  return [...pickedWords];
}
