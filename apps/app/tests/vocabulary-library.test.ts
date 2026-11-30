import { describe, expect, test } from "vitest";
import { VOCABULARY_LEVELS } from "@/modules/vocabulary/constants/vocabulary";
import {
  type VocabularyWord,
  vocabularyLibrarySchema,
  vocabularyWordSchema,
} from "@/modules/vocabulary/vocabulary.schema";
import { vocabularyLibrary } from "@/modules/vocabulary/vocabulary-library";

const wordFiles = import.meta.glob<VocabularyWord[]>(
  "../src/modules/vocabulary/data/words/*.json",
  { eager: true, import: "default" }
);

describe("vocabulary library", () => {
  test.each(Object.entries(wordFiles))(
    "%s has valid words, in order, under their letter",
    (path, entries) => {
      const letter = path.match(/([a-z])\.json$/)?.[1];
      const words = entries.map((entry) => entry.word);

      expect(entries.flatMap(findProblems)).toEqual([]);
      expect(words.filter((word) => word[0] !== letter)).toEqual([]);
      expect(words).toEqual([...new Set(words)].sort());
    }
  );

  test("never repeats a word or a sentence", () => {
    const parsed = vocabularyLibrarySchema.safeParse(vocabularyLibrary);

    expect(parsed.error?.issues ?? []).toEqual([]);
  });

  test("has words at every level", () => {
    const levels = new Set(vocabularyLibrary.map((word) => word.level));

    expect([...levels].sort()).toEqual([...VOCABULARY_LEVELS].sort());
  });
});

function findProblems(entry: VocabularyWord): string[] {
  const { error } = vocabularyWordSchema.safeParse(entry);

  return (error?.issues ?? []).map(
    ({ path, message }) =>
      `${entry.word} → ${path.join(".") || "entry"}: ${message}`
  );
}
