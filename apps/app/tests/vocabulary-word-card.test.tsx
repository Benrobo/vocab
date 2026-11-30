import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { VocabularyWordCard } from "@/modules/vocabulary/components/vocabulary-word-card";
import { splitSentenceByHeadword } from "@/modules/vocabulary/utils/split-sentence-by-headword";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const QUAINT: VocabularyWord = {
  id: "quaint",
  word: "quaint",
  pronunciation: "/kweɪnt/",
  partOfSpeech: "adjective",
  level: "intermediate",
  meanings: [
    "Attractive in an unusual or charmingly old-fashioned way.",
    "Odd in a way that seems slightly amusing or out of date.",
  ],
  examples: [
    "We stayed in a quaint cottage with a thatched roof and tiny windows.",
    "Writing letters by hand now seems a little quaint to many teenagers.",
  ],
};

describe("VocabularyWordCard", () => {
  test("shows the word with its pronunciation, part of speech and level", () => {
    render(<VocabularyWordCard word={QUAINT} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "quaint" })
    ).toBeDefined();
    expect(screen.getByText("/kweɪnt/")).toBeDefined();
    expect(screen.getByText("adjective")).toBeDefined();
    expect(screen.getByText("Intermediate")).toBeDefined();
  });

  test("lists every meaning and both examples", () => {
    render(<VocabularyWordCard word={QUAINT} />);

    for (const meaning of QUAINT.meanings) {
      expect(screen.getByText(meaning)).toBeDefined();
    }

    const exampleItems = screen
      .getByRole("heading", { name: "In a sentence" })
      .parentElement?.querySelectorAll("li");

    expect(exampleItems).toHaveLength(2);
    expect(exampleItems?.[0]?.textContent).toBe(QUAINT.examples[0]);
  });

  test("emphasises the headword inside each example", () => {
    render(<VocabularyWordCard word={QUAINT} />);

    const emphasisedWords = screen
      .getAllByText("quaint", { selector: "strong" })
      .map((element) => element.textContent);

    expect(emphasisedWords).toEqual(["quaint", "quaint"]);
  });
});

describe("splitSentenceByHeadword", () => {
  test("marks the headword and its suffixed forms, ignoring case", () => {
    const parts = splitSentenceByHeadword(
      "Borrow it today; she borrowed one yesterday.",
      "borrow"
    );

    expect(
      parts.filter((part) => part.isHeadword).map((part) => part.text)
    ).toEqual(["Borrow", "borrowed"]);
    expect(parts.map((part) => part.text).join("")).toBe(
      "Borrow it today; she borrowed one yesterday."
    );
  });
});
