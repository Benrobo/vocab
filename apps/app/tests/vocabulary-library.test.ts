import { describe, expect, test } from "vitest";
import { VOCABULARY_LEVELS } from "@/modules/vocabulary/constants/vocabulary";
import {
  vocabularyLibrarySchema,
  vocabularyWordShapeSchema,
} from "@/modules/vocabulary/vocabulary.schema";
import {
  findVocabularyWord,
  vocabularyLibrary,
} from "@/modules/vocabulary/vocabulary-library";

const wordFileLoaders = import.meta.glob<unknown>(
  "../src/modules/vocabulary/data/words/*.json",
  { import: "default" }
);

describe("vocabulary library", () => {
  test("matches the library schema, with every id appearing once", () => {
    const parsed = vocabularyLibrarySchema.safeParse(vocabularyLibrary);

    expect(parsed.error?.issues ?? []).toEqual([]);
  });

  test("includes every entry from every word file", async () => {
    const wordFiles = await Promise.all(
      Object.values(wordFileLoaders).map((loadWordFile) => loadWordFile())
    );
    const fileWordIds = wordFiles.flatMap((wordFile) =>
      vocabularyWordShapeSchema
        .array()
        .parse(wordFile)
        .map((word) => word.id)
    );
    const libraryWordIds = vocabularyLibrary.map((word) => word.id);

    expect(libraryWordIds.toSorted()).toEqual(fileWordIds.toSorted());
  });

  test("covers every level, with more beginner than professional words", () => {
    const levelCounts = VOCABULARY_LEVELS.map(
      (level) => vocabularyLibrary.filter((word) => word.level === level).length
    );
    const [beginnerCount = 0, , , professionalCount = 0] = levelCounts;

    expect(levelCounts.every((count) => count > 0)).toBe(true);
    expect(beginnerCount).toBeGreaterThan(professionalCount);
  });

  test("finds an entry by its id", () => {
    const [firstWord] = vocabularyLibrary;

    expect(firstWord).toBeDefined();
    expect(findVocabularyWord(firstWord?.id ?? "")).toBe(firstWord);
    expect(findVocabularyWord("not-a-word")).toBeUndefined();
  });
});
