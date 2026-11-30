import { capitalise } from "@/utils/capitalise";
import { toNumberWord } from "@/utils/number-word";

export function formatDailyWordCount(count: number): string {
  return count === 1 ? "1 word a day" : `${count} words a day`;
}

export function formatWordsForToday(count: number): string {
  return count === 1
    ? "Your word for today"
    : `${capitalise(toNumberWord(count))} words for today`;
}

export function formatDailyWordPage(
  pageIndex: number,
  wordCount: number
): string {
  if (pageIndex >= wordCount) {
    return "All done";
  }

  return wordCount === 1
    ? "Today’s word"
    : `Word ${pageIndex + 1} of ${wordCount}`;
}

export function formatDailyWordsReady(count: number): string {
  return count === 1
    ? "Today’s word is ready"
    : `Today’s ${count} words are ready`;
}

export function formatDailyWordsFinished(count: number): string {
  if (count === 1) {
    return "That’s today’s word.";
  }

  if (count === 2) {
    return "That’s both for today.";
  }

  return `That’s all ${toNumberWord(count)} for today.`;
}
