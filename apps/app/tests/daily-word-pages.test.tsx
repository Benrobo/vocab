import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { type ReactNode, useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { DailyWordPages } from "@/modules/daily-words/components/daily-word-pages";
import { DailyWordsSummary } from "@/modules/daily-words/components/daily-words-summary";
import {
  learningPreferencesStore,
  updateLearningPreferences,
} from "@/modules/preferences/learning-preferences";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const PAGER_WIDTH = 390;
const DAILY_WORDS: VocabularyWord[] = [
  {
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
  },
  {
    id: "brisk",
    word: "brisk",
    pronunciation: "/brɪsk/",
    partOfSpeech: "adjective",
    level: "beginner",
    meanings: ["Quick and full of energy."],
    examples: [
      "We went for a brisk walk along the seafront before breakfast.",
      "Business at the market stall was brisk all morning.",
    ],
  },
];

describe("DailyWordPages", () => {
  beforeEach(() => {
    learningPreferencesStore.reset();
  });

  test("gives every word its own page and ends with a summary", async () => {
    updateLearningPreferences({ dailyWordCount: DAILY_WORDS.length });
    renderInsideRouter(
      <DailyWordPages
        dailyWords={{ utcDay: "2026-11-29", words: DAILY_WORDS }}
        renderWordActions={() => null}
      />
    );

    expect(
      await screen.findByRole("region", { name: "Word 1 of 2" })
    ).toBeDefined();
    expect(screen.getByRole("region", { name: "Word 2 of 2" })).toBeDefined();
    expect(screen.getByRole("region", { name: "All done" })).toBeDefined();
    expect(screen.getByText("Sunday 29 November")).toBeDefined();
    expect(screen.getByRole("button", { name: "2 words a day" })).toBeDefined();
  });

  test("shows one progress segment per word, starting on the first", async () => {
    renderInsideRouter(
      <DailyWordPages
        dailyWords={{ utcDay: "2026-11-29", words: DAILY_WORDS }}
        renderWordActions={() => null}
      />
    );

    const progress = await screen.findByRole("navigation", {
      name: "Today’s progress",
    });
    const segments = progress.querySelectorAll("button");
    const currentSegments = progress.querySelectorAll('[aria-current="step"]');

    expect(segments).toHaveLength(DAILY_WORDS.length);
    expect(currentSegments).toHaveLength(1);
    expect(currentSegments[0]?.getAttribute("aria-label")).toBe("Word 1");
  });

  test("leaves out the progress bar when there is only one word", async () => {
    renderInsideRouter(
      <DailyWordPages
        dailyWords={{ utcDay: "2026-11-29", words: DAILY_WORDS.slice(0, 1) }}
        renderWordActions={() => null}
      />
    );

    expect(
      await screen.findByRole("region", { name: "Today’s word" })
    ).toBeDefined();
    expect(
      screen.queryByRole("navigation", { name: "Today’s progress" })
    ).toBeNull();
  });

  test("names the page being read beside the mascot", async () => {
    renderInsideRouter(
      <DailyWordPages
        dailyWords={{ utcDay: "2026-11-29", words: DAILY_WORDS }}
        renderWordActions={() => null}
      />
    );

    expect(await screen.findByText("Word 1 of 2")).toBeDefined();
    expect(document.querySelector('[data-slot="avatar"] svg')).not.toBeNull();

    swipeToPage(1);
    expect(screen.getByText("Word 2 of 2")).toBeDefined();

    swipeToPage(2);
    expect(screen.getByText("All done")).toBeDefined();
  });

  test("goes back to the first word when new words are drawn", async () => {
    renderInsideRouter(<RedrawablePages />);
    await screen.findByText("Word 1 of 2");

    swipeToPage(1);
    expect(screen.getByText("Word 2 of 2")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Draw new words" }));
    expect(screen.getByText("Word 1 of 2")).toBeDefined();
  });
});

describe("DailyWordsSummary", () => {
  test("leads back to any of today's words", () => {
    const showWord = vi.fn();

    render(<DailyWordsSummary words={DAILY_WORDS} onShowWord={showWord} />);

    expect(
      screen.getByRole("heading", { name: "That’s both for today." })
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "brisk" }));
    expect(showWord).toHaveBeenLastCalledWith(1);

    fireEvent.click(
      screen.getByRole("button", { name: "Back to the first word" })
    );
    expect(showWord).toHaveBeenLastCalledWith(0);
  });

  test("offers a single way back when there is one word", () => {
    const showWord = vi.fn();

    render(
      <DailyWordsSummary
        words={DAILY_WORDS.slice(0, 1)}
        onShowWord={showWord}
      />
    );

    expect(
      screen.getByRole("heading", { name: "That’s today’s word." })
    ).toBeDefined();
    expect(screen.getAllByRole("button")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Back to the word" }));
    expect(showWord).toHaveBeenCalledWith(0);
  });
});

function RedrawablePages() {
  const [words, setWords] = useState(DAILY_WORDS);

  return (
    <>
      <button type="button" onClick={() => setWords(DAILY_WORDS.toReversed())}>
        Draw new words
      </button>
      <DailyWordPages
        dailyWords={{ utcDay: "2026-11-29", words }}
        renderWordActions={() => null}
      />
    </>
  );
}

function swipeToPage(pageIndex: number) {
  const pager = screen.getByRole("region", { name: "All done" }).parentElement;

  if (!pager) {
    throw new Error("The pages are missing their scroll container.");
  }

  Object.defineProperty(pager, "clientWidth", {
    configurable: true,
    value: PAGER_WIDTH,
  });
  pager.scrollLeft = pageIndex * PAGER_WIDTH;
  fireEvent.scroll(pager);
}

function renderInsideRouter(page: ReactNode) {
  const rootRoute = createRootRoute({ component: () => page });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory(),
  });

  return render(<RouterProvider router={router} />);
}
