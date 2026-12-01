import { useMemo } from "react";
import { useStorage } from "@/hooks/use-storage";
import {
  DAILY_SELECTION_KEY,
  dailySelectionSchema,
  findWords,
} from "@/modules/daily-words/daily-words";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";
import { dayjs, toUtcDay } from "@/utils/date";

type DailyWords = {
  utcDay: string;
  words: readonly VocabularyWord[];
};

export function useDailyWords(): DailyWords {
  const [selection] = useStorage(DAILY_SELECTION_KEY, dailySelectionSchema);
  const words = useMemo(() => findWords(selection?.wordIds ?? []), [selection]);

  return { utcDay: selection?.utcDay ?? toUtcDay(dayjs()), words };
}
