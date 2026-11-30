import { describe, expect, test } from "vitest";
import { vocabularyWordSchema } from "@/modules/vocabulary/vocabulary.schema";

const wordFileLoaders = import.meta.glob<unknown>(
  "../src/modules/vocabulary/data/words/*.json",
  { import: "default" }
);

describe.each(Object.entries(wordFileLoaders))("%s", (path, loadWordFile) => {
  const letter = path.match(/\/([a-z])\.json$/)?.[1] ?? "";

  test("is named after one letter and holds a list of words", async () => {
    const wordFile = await loadWordFile();

    expect(letter).toMatch(/^[a-z]$/);
    expect(Array.isArray(wordFile)).toBe(true);
  });

  test("has entries that match the vocabulary word schema", async () => {
    const entries = await loadEntries(loadWordFile);

    const problems = entries.flatMap((entry) => {
      const parsed = vocabularyWordSchema.safeParse(entry);

      if (parsed.success) {
        return [];
      }

      return parsed.error.issues.map(
        (issue) =>
          `${describeEntry(entry)} → ${issue.path.join(".") || "entry"}: ${issue.message}`
      );
    });

    expect(problems).toEqual([]);
  });

  test("keeps every word under its letter, in alphabetical order, once", async () => {
    const entries = await loadEntries(loadWordFile);
    const words = entries.map(describeEntry);
    const sortedUniqueWords = [...new Set(words)].sort();

    expect(words.filter((word) => !word.startsWith(letter))).toEqual([]);
    expect(words).toEqual(sortedUniqueWords);
  });
});

async function loadEntries(
  loadWordFile: () => Promise<unknown>
): Promise<unknown[]> {
  const wordFile = await loadWordFile();

  return Array.isArray(wordFile) ? wordFile : [];
}

function describeEntry(entry: unknown): string {
  if (typeof entry === "object" && entry !== null && "word" in entry) {
    return String(entry.word);
  }

  return JSON.stringify(entry);
}
