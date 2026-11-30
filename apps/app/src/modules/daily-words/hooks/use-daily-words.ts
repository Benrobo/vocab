import { useMemo } from "react";
import { toast } from "sonner";
import { useStorage } from "@/hooks/use-storage";
import {
  DAILY_SELECTION_KEY,
  dailySelectionSchema,
  findWords,
  loadDailyWords,
} from "@/modules/daily-words/daily-words";
import {
  LEARNING_PREFERENCES_KEY,
  learningPreferencesSchema,
} from "@/modules/preferences/learning-preferences";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";
import { dayjs, toUtcDay } from "@/utils/date";

type DailyWords = {
  utcDay: string;
  words: readonly VocabularyWord[];
  dailyWordCount: number;
  changeWordCount: (wordCount: number) => void;
};

export function useDailyWords(): DailyWords {
  const [selection] = useStorage(DAILY_SELECTION_KEY, dailySelectionSchema);
  const [preferences, savePreferences] = useStorage(
    LEARNING_PREFERENCES_KEY,
    learningPreferencesSchema
  );
  const words = useMemo(() => findWords(selection?.wordIds ?? []), [selection]);

  function changeWordCount(dailyWordCount: number) {
    savePreferences({ ...preferences, dailyWordCount });
    loadDailyWords();
    toast.success(
      dailyWordCount === 1
        ? "Today’s word is ready"
        : `Today’s ${dailyWordCount} words are ready`,
      { id: "daily-word-count" }
    );
  }

  return {
    utcDay: selection?.utcDay ?? toUtcDay(dayjs()),
    words,
    dailyWordCount: preferences.dailyWordCount,
    changeWordCount,
  };
}
