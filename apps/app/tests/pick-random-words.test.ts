import { describe, expect, test } from "vitest";
import { pickRandomWords } from "@/modules/vocabulary/utils/pick-random-words";
import { vocabularyLibrary } from "@/modules/vocabulary/vocabulary-library";

const SAMPLE_WORDS = vocabularyLibrary.slice(0, 5);

describe("pickRandomWords", () => {
  test("picks the requested number of different words", () => {
    const pickedWords = pickRandomWords(vocabularyLibrary, 10);
    const pickedIds = new Set(pickedWords.map((word) => word.id));

    expect(pickedWords).toHaveLength(10);
    expect(pickedIds.size).toBe(10);
  });

  test("picks only words from the given list", () => {
    const pickedWords = pickRandomWords(SAMPLE_WORDS, 3);

    for (const word of pickedWords) {
      expect(SAMPLE_WORDS).toContain(word);
    }
  });

  test("uses the random source to choose each word", () => {
    const pickedWords = pickRandomWords(SAMPLE_WORDS, 2, () => 0);

    expect(pickedWords).toEqual(SAMPLE_WORDS.slice(0, 2));
  });

  test("never asks for more words than the list holds", () => {
    expect(pickRandomWords(SAMPLE_WORDS, 20)).toHaveLength(SAMPLE_WORDS.length);
    expect(pickRandomWords(SAMPLE_WORDS, 0)).toEqual([]);
    expect(pickRandomWords([], 3)).toEqual([]);
  });

  test("stays within the list when the random source returns its upper edge", () => {
    const pickedWords = pickRandomWords(SAMPLE_WORDS, 2, () => 1);

    expect(pickedWords).toEqual(SAMPLE_WORDS.slice(-2).toReversed());
  });
});
