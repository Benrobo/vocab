import { describe, expect, test } from "vitest";
import {
  formatDailyWordCount,
  formatDailyWordPage,
  formatDailyWordsFinished,
  formatDailyWordsReady,
  formatWordsForToday,
} from "@/modules/daily-words/utils/daily-word-copy";
import { toNumberWord } from "@/utils/number-word";

describe("daily word copy", () => {
  test("describes the words-per-day count in the singular and plural", () => {
    expect(formatDailyWordCount(1)).toBe("1 word a day");
    expect(formatDailyWordCount(4)).toBe("4 words a day");
  });

  test("sums up the day's words for the chat header", () => {
    expect(formatWordsForToday(1)).toBe("Your word for today");
    expect(formatWordsForToday(5)).toBe("Five words for today");
  });

  test("names each page by its place in the day's words", () => {
    expect(formatDailyWordPage(0, 1)).toBe("Today’s word");
    expect(formatDailyWordPage(3, 5)).toBe("Word 4 of 5");
    expect(formatDailyWordPage(5, 5)).toBe("All done");
  });

  test("announces that a fresh selection is ready", () => {
    expect(formatDailyWordsReady(1)).toBe("Today’s word is ready");
    expect(formatDailyWordsReady(3)).toBe("Today’s 3 words are ready");
  });

  test("spells out the count once the day's words are finished", () => {
    expect(formatDailyWordsFinished(1)).toBe("That’s today’s word.");
    expect(formatDailyWordsFinished(2)).toBe("That’s both for today.");
    expect(formatDailyWordsFinished(3)).toBe("That’s all three for today.");
  });
});

describe("number words", () => {
  test("spells out numbers up to ten and uses digits after that", () => {
    expect(toNumberWord(0)).toBe("zero");
    expect(toNumberWord(10)).toBe("ten");
    expect(toNumberWord(11)).toBe("11");
  });
});
