import { type Dayjs, dayjs } from "@/lib/dayjs";
import {
  type DailySelection,
  dailySelectionStore,
} from "@/modules/daily-words/daily-selection";
import { learningPreferencesStore } from "@/modules/preferences/learning-preferences";
import { pickRandomWords } from "@/modules/vocabulary/utils/pick-random-words";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import {
  findVocabularyWord,
  vocabularyLibrary,
} from "@/modules/vocabulary/vocabulary-library";
import { toUtcDay } from "@/utils/utc-day";

export type DailyWords = {
  utcDay: string;
  words: VocabularyWord[];
};

export function loadDailyWords(now: Dayjs = dayjs()): DailyWords {
  const utcDay = toUtcDay(now);
  const { dailyWordCount } = learningPreferencesStore.read();
  const expectedWordCount = Math.min(dailyWordCount, vocabularyLibrary.length);
  const storedWords = readStoredWords(
    dailySelectionStore.read(),
    utcDay,
    expectedWordCount
  );

  if (storedWords) {
    return { utcDay, words: storedWords };
  }

  const words = pickRandomWords(vocabularyLibrary, expectedWordCount);

  if (words.length > 0) {
    dailySelectionStore.write({
      utcDay,
      wordIds: words.map((word) => word.id),
    });
  }

  return { utcDay, words };
}

function readStoredWords(
  selection: DailySelection | null,
  utcDay: string,
  expectedWordCount: number
): VocabularyWord[] | null {
  if (
    selection === null ||
    selection.utcDay !== utcDay ||
    selection.wordIds.length !== expectedWordCount
  ) {
    return null;
  }

  const words: VocabularyWord[] = [];

  for (const wordId of selection.wordIds) {
    const word = findVocabularyWord(wordId);

    if (!word) {
      return null;
    }

    words.push(word);
  }

  return words;
}
