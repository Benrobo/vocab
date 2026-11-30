import { beforeEach, describe, expect, test, vi } from "vitest";
import { dayjs } from "@/lib/dayjs";
import {
  changeDailyWordCount,
  dailySelectionStore,
} from "@/modules/daily-words/daily-selection";
import { loadDailyWords } from "@/modules/daily-words/load-daily-words";
import { learningPreferencesStore } from "@/modules/preferences/learning-preferences";

const MORNING = dayjs.utc("2026-11-29T08:00:00Z");
const EVENING = dayjs.utc("2026-11-29T22:30:00Z");
const NEXT_MORNING = dayjs.utc("2026-11-30T00:05:00Z");

describe("daily words", () => {
  beforeEach(() => {
    learningPreferencesStore.reset();
    dailySelectionStore.reset();
  });

  test("gives one word a day by default", () => {
    const dailyWords = loadDailyWords(MORNING);

    expect(dailyWords.utcDay).toBe("2026-11-29");
    expect(dailyWords.words).toHaveLength(1);
  });

  test("stores the selection in localStorage under the UTC day", () => {
    const dailyWords = loadDailyWords(MORNING);
    const storedText = window.localStorage.getItem("vocab:daily-selection");

    expect(JSON.parse(storedText ?? "null")).toEqual({
      utcDay: "2026-11-29",
      wordIds: dailyWords.words.map((word) => word.id),
    });
  });

  test("returns the stored selection again later the same day", () => {
    const morningWords = loadDailyWords(MORNING);
    const eveningWords = loadDailyWords(EVENING);

    expect(eveningWords.words).toEqual(morningWords.words);
  });

  test("retrieves the stored selection after the page is reloaded", async () => {
    const savedWords = loadDailyWords(MORNING);

    vi.resetModules();
    const reloadedModule = await import(
      "@/modules/daily-words/load-daily-words"
    );
    const reloadedWords = reloadedModule.loadDailyWords(EVENING);

    expect(reloadedWords.words).toEqual(savedWords.words);
  });

  test("starts a new selection on the next UTC day", () => {
    loadDailyWords(MORNING);
    const nextDayWords = loadDailyWords(NEXT_MORNING);

    expect(nextDayWords.utcDay).toBe("2026-11-30");
    expect(dailySelectionStore.read()?.utcDay).toBe("2026-11-30");
  });

  test("draws a new selection when the daily word count changes", () => {
    loadDailyWords(MORNING);

    changeDailyWordCount(4);

    expect(learningPreferencesStore.read().dailyWordCount).toBe(4);
    expect(dailySelectionStore.read()).toBeNull();
    expect(loadDailyWords(EVENING).words).toHaveLength(4);
  });

  test("keeps today's selection when the count is set to its current value", () => {
    const morningWords = loadDailyWords(MORNING);

    changeDailyWordCount(1);

    expect(loadDailyWords(EVENING).words).toEqual(morningWords.words);
  });

  test("replaces a stored selection that points at unknown words", () => {
    dailySelectionStore.write({
      utcDay: "2026-11-29",
      wordIds: ["no-such-word"],
    });

    const dailyWords = loadDailyWords(MORNING);

    expect(dailyWords.words).toHaveLength(1);
    expect(dailyWords.words[0]?.id).not.toBe("no-such-word");
  });
});
