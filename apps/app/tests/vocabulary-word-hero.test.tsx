import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { VocabularyWordHero } from "@/modules/vocabulary/components/vocabulary-word-hero";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const WORD: VocabularyWord = {
  id: "quaint",
  word: "quaint",
  pronunciation: "/kweɪnt/",
  partOfSpeech: "adjective",
  level: "intermediate",
  meanings: ["Attractive in an unusual or charmingly old-fashioned way."],
  examples: [
    "We stayed in a quaint cottage with a thatched roof and tiny windows.",
    "Writing letters by hand now seems a little quaint to many teenagers.",
  ],
};

describe("VocabularyWordHero", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("puts a labelled listen button before the word's other actions", () => {
    vi.stubGlobal("speechSynthesis", {});
    render(
      <VocabularyWordHero
        word={WORD}
        actions={<button type="button">Share</button>}
      />
    );

    const [listenButton, shareButton] = screen.getAllByRole("button");

    expect(listenButton?.getAttribute("aria-label")).toBe("Listen to quaint");
    expect(listenButton?.textContent).toBe("Listen");
    expect(shareButton?.textContent).toBe("Share");
  });

  test("keeps the other actions when the browser cannot speak", () => {
    render(
      <VocabularyWordHero
        word={WORD}
        actions={<button type="button">Share</button>}
      />
    );

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Share" })).toBeDefined();
  });
});
