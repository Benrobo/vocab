import { beforeEach, describe, expect, test, vi } from "vitest";
import { storage } from "@/lib/storage";
import {
  loadDailyWords,
  saveForTomorrow,
} from "@/modules/daily-words/daily-words";
import { dayjs } from "@/utils/date";

const MORNING = dayjs.utc("2026-11-29T08:00:00Z");
const EVENING = dayjs.utc("2026-11-29T22:30:00Z");
const NEXT_MORNING = dayjs.utc("2026-11-30T00:05:00Z");

describe("daily words", () => {
  beforeEach(() => {
    storage.remove("vocab:learning-preferences");
    storage.remove("vocab:daily-selection");
  });

  test("are all different, and match the reader's number and level", () => {
    storage.set("vocab:learning-preferences", {
      dailyWordCount: 10,
      level: "professional",
    });

    const words = loadDailyWords(MORNING);

    expect(new Set(words.map((word) => word.id)).size).toBe(10);
    expect(new Set(words.map((word) => word.level))).toEqual(
      new Set(["professional"])
    );
  });

  test("only follow a change from the next day", () => {
    saveForTomorrow({ dailyWordCount: 10, level: "professional" }, MORNING);
    expect(loadDailyWords(EVENING)).toHaveLength(1);

    const words = loadDailyWords(NEXT_MORNING);

    expect(words).toHaveLength(10);
    expect(new Set(words.map((word) => word.level))).toEqual(
      new Set(["professional"])
    );
  });

  test("are one word when the saved number is out of range", () => {
    storage.set("vocab:learning-preferences", { dailyWordCount: 99 });

    expect(loadDailyWords(MORNING)).toHaveLength(1);
  });

  test("stay the same all day, even after a reload", async () => {
    const words = loadDailyWords(MORNING);

    expect(loadDailyWords(EVENING)).toEqual(words);

    vi.resetModules();
    const reloadedStorage = await import("@/lib/storage");
    const reloadedWords = await import("@/modules/daily-words/daily-words");
    await reloadedStorage.storage.load();

    expect(reloadedWords.loadDailyWords(EVENING)).toEqual(words);
  });

  test("are drawn again on the next UTC day", () => {
    loadDailyWords(MORNING);
    expect(storage.get("vocab:daily-selection")).toMatchObject({
      utcDay: "2026-11-29",
    });

    loadDailyWords(NEXT_MORNING);
    expect(storage.get("vocab:daily-selection")).toMatchObject({
      utcDay: "2026-11-30",
    });
  });

  test("are replaced when a saved word is no longer in the library", () => {
    storage.set("vocab:daily-selection", {
      utcDay: "2026-11-29",
      wordIds: ["no-such-word"],
      remainingWordIds: ["no-such-word"],
    });

    const [word, ...otherWords] = loadDailyWords(MORNING);

    expect(word?.id).not.toBe("no-such-word");
    expect(otherWords).toEqual([]);
  });
});
