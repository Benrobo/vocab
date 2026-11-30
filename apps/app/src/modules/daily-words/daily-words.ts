import { z } from "zod";
import { storage } from "@/lib/storage";
import {
  LEARNING_PREFERENCES_KEY,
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
  const { dailyWordCount } = learningPreferencesSchema.parse(
    storage.get(LEARNING_PREFERENCES_KEY)
  );
  const wordCount = Math.min(dailyWordCount, vocabularyLibrary.length);
  const selection = readDailySelection();
  const savedWords = findWords(selection?.wordIds ?? []);

  if (selection?.utcDay === utcDay && savedWords.length === wordCount) {
    return savedWords;
  }

  const words = pickRandomWords(wordCount);
  const wordIds = words.map((word) => word.id);

  saveDailySelection({ utcDay, wordIds, remainingWordIds: wordIds });

  return words;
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

function pickRandomWords(wordCount: number): VocabularyWord[] {
  const pickedWords = new Set<VocabularyWord>();

  while (pickedWords.size < wordCount) {
    const pickIndex = Math.floor(Math.random() * vocabularyLibrary.length);
    const word = vocabularyLibrary[pickIndex];

    if (word) {
      pickedWords.add(word);
    }
  }

  return [...pickedWords];
}
