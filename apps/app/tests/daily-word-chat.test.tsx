import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { type Dayjs, dayjs } from "@/lib/dayjs";
import { DailyWordChat } from "@/modules/daily-words/components/daily-word-chat";
import {
  dailyChatStore,
  saveDailyChatStart,
} from "@/modules/daily-words/daily-chat";
import { createDailyChat } from "@/modules/daily-words/utils/create-daily-chat";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const UTC_DAY = "2026-11-29";
const CHAT_KEY = `${UTC_DAY} quaint brisk`;
const MORNING = dayjs("2026-11-29T09:41:00");
const STEP_MS = 50;
const LONGEST_WAIT_MS = 15_000;
const QUAINT: VocabularyWord = {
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
const BRISK: VocabularyWord = {
  id: "brisk",
  word: "brisk",
  pronunciation: "/brɪsk/",
  partOfSpeech: "adjective",
  level: "beginner",
  meanings: ["Quick and full of energy.", "Busy, as of trade."],
  examples: [
    "We went for a brisk walk along the seafront before breakfast.",
    "Business at the market stall was brisk all morning.",
  ],
};
const DAILY_WORDS = [QUAINT, BRISK];

describe("createDailyChat", () => {
  test("asks first, then sends every word and says goodbye", () => {
    expect(
      createDailyChat(DAILY_WORDS, MORNING).map(
        ({ sender, id }) => `${sender} ${id}`
      )
    ).toEqual([
      "vee question",
      "reader answer",
      "vee opening",
      "vee word-quaint",
      "vee word-brisk",
      "vee goodbye",
      "vee sticker",
    ]);
  });

  test("greets the reader by the time of day the chat started", () => {
    expect(listTexts(2, MORNING.hour(11))[0]).toMatch(/^Morning!/);
    expect(listTexts(2, MORNING.hour(12))[0]).toMatch(/^Afternoon!/);
    expect(listTexts(2, MORNING.hour(18))[0]).toMatch(/^Evening!/);
  });

  test("talks about one, two or several words", () => {
    expect(listTexts(1, MORNING)).toEqual([
      "Morning!\nReady to see today’s word?",
      "Yes, I’m ready",
      "Lovely! Here it comes.",
      "That’s today done.\nYour next word arrives tomorrow.",
    ]);
    expect(listTexts(2, MORNING)).toEqual([
      "Morning!\nReady to see today’s words?",
      "Yes, I’m ready",
      "Lovely! Here they come.",
      "That’s both.\nNew words arrive tomorrow.",
    ]);
    expect(listTexts(3, MORNING).at(-1)).toBe(
      "That’s all three.\nNew words arrive tomorrow."
    );
  });
});

describe("DailyWordChat", () => {
  beforeEach(() => {
    dailyChatStore.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test("welcomes the reader before showing any words", async () => {
    renderChat();

    expect(
      await screen.findByText("Ready to see today’s words?")
    ).toBeDefined();
    expect(screen.getByRole("button", { name: "No, not yet" })).toBeDefined();
    expect(screen.queryByRole("log")).toBeNull();
    expect(dailyChatStore.read()).toBeNull();
  });

  test("lets Vee rest until the reader is ready", async () => {
    renderChat();
    fireEvent.click(await screen.findByRole("button", { name: "No, not yet" }));

    const startButton = screen.getByRole("button", { name: "Yes, I’m ready" });

    expect(screen.getByText("No rush.")).toBeDefined();
    expect(document.activeElement).toBe(startButton);
    expect(dailyChatStore.read()).toBeNull();

    fireEvent.click(startButton);

    expect(await screen.findByRole("log")).toBeDefined();
  });

  test("sends the words one at a time, with typing in between", async () => {
    await startChat();

    expect(dailyChatStore.read()?.chatKey).toBe(CHAT_KEY);
    expect(screen.queryByRole("log")).toBeNull();
    expect(passTime(LONGEST_WAIT_MS)).toEqual([
      "answer",
      "typing",
      "opening",
      "typing",
      "word-quaint",
      "typing",
      "word-brisk",
      "typing",
      "goodbye",
      "sticker",
    ]);
  });

  test("waits while a word's details are open", async () => {
    await startChat();
    passTimeUntil("word-quaint");
    fireEvent.click(screen.getByRole("button", { name: "Details for quaint" }));

    const sheet = within(screen.getByRole("dialog"));

    expect(sheet.queryByRole("button", { name: "Next word" })).toBeNull();
    expect(passTime(LONGEST_WAIT_MS)).toEqual(["word-quaint"]);

    fireEvent.click(sheet.getByRole("button", { name: "Close" }));
    passTimeUntil("word-brisk");
  });

  test("waits while a finger is on the screen", async () => {
    await startChat();
    passTimeUntil("word-quaint");
    fireEvent.touchStart(findThread(), { touches: [{ identifier: 1 }] });

    expect(passTime(LONGEST_WAIT_MS)).toEqual(["word-quaint"]);

    fireEvent.touchEnd(findThread(), { touches: [] });
    passTimeUntil("word-brisk");
  });

  test("keeps the reader's place and counts the new messages", async () => {
    await startChat();
    passTimeUntil("word-quaint");

    const thread = findThread();
    const jumpButton = screen.getByRole("button", {
      name: "Go to the latest message",
    });

    Object.defineProperties(thread, {
      scrollHeight: { value: 1000 },
      clientHeight: { value: 500 },
    });
    passTimeUntil("word-brisk");

    expect(thread.scrollTop).toBe(1000);
    expect(jumpButton.hasAttribute("inert")).toBe(true);

    thread.scrollTop = 100;
    fireEvent.scroll(thread);
    passTimeUntil("sticker");

    expect(thread.scrollTop).toBe(100);
    expect(jumpButton.hasAttribute("inert")).toBe(false);
    expect(jumpButton.getAttribute("aria-label")).toBe("Go to 2 new messages");

    fireEvent.click(jumpButton);

    expect(jumpButton.hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(thread);
  });

  test("shows everything at once with reduced motion", async () => {
    const { matchMedia } = window;

    vi.stubGlobal("matchMedia", (query: string) => ({
      ...matchMedia(query),
      matches: query.includes("prefers-reduced-motion"),
    }));
    await startChat();

    expect(passTime(STEP_MS)).toEqual(["sticker"]);
  });

  test("shows everything straight away when the reader comes back", async () => {
    saveDailyChatStart(CHAT_KEY, MORNING);
    renderChat();

    expect(await screen.findByText("Today 9:41")).toBeDefined();
    expect(readLatestRowId()).toBe("sticker");
    expect(screen.getByRole("heading", { name: "brisk" })).toBeDefined();
    expect(screen.getByText("+ 1 more meaning")).toBeDefined();
  });

  test("asks again when the day's words change", async () => {
    saveDailyChatStart("2026-11-28 tiny midnight", MORNING);
    renderChat();

    expect(
      await screen.findByRole("button", { name: "Yes, I’m ready" })
    ).toBeDefined();
    expect(screen.queryByRole("log")).toBeNull();
  });

  test("opens a word's details and turns to the others", async () => {
    saveDailyChatStart(CHAT_KEY, MORNING);
    renderChat();
    fireEvent.click(
      await screen.findByRole("button", { name: "Details for quaint" })
    );

    const sheet = within(await screen.findByRole("dialog"));

    expect(sheet.getByText("1 of 2")).toBeDefined();
    expect(sheet.getAllByRole("heading", { name: "quaint" })).toHaveLength(2);
    expect(sheet.getByText(/thatched roof/)).toBeDefined();
    expect(sheet.getByText("Actions for quaint")).toBeDefined();

    fireEvent.click(sheet.getByRole("button", { name: "Next word" }));

    expect(sheet.getByText("2 of 2")).toBeDefined();
    expect(sheet.getAllByRole("heading", { name: "brisk" })).toHaveLength(2);
    expect(sheet.queryByRole("heading", { name: "quaint" })).toBeNull();
    expect(sheet.getByText("Actions for brisk")).toBeDefined();
  });

  test("puts the sound wave and the details beside each other", async () => {
    vi.stubGlobal("speechSynthesis", {});
    saveDailyChatStart(CHAT_KEY, MORNING);
    renderChat();

    const details = await screen.findByRole("button", {
      name: "Details for quaint",
    });
    const listen = screen.getByRole("button", { name: "Listen to quaint" });

    expect(listen.textContent).toBe("");
    expect(listen.nextElementSibling).toBe(details);
  });
});

function listTexts(wordCount: number, startedAt: Dayjs): string[] {
  const words = Array.from({ length: wordCount }, () => QUAINT);

  return createDailyChat(words, startedAt).flatMap((message) =>
    message.kind === "text" ? [message.text] : []
  );
}

async function startChat() {
  renderChat();

  const startButton = await screen.findByRole("button", {
    name: "Yes, I’m ready",
  });

  vi.useFakeTimers();
  fireEvent.click(startButton);
}

function passTime(milliseconds: number): string[] {
  const latestRowIds: string[] = [];

  for (let elapsed = 0; elapsed < milliseconds; elapsed += STEP_MS) {
    act(() => {
      vi.advanceTimersByTime(STEP_MS);
    });

    const latestRowId = readLatestRowId();

    if (latestRowId && latestRowId !== latestRowIds.at(-1)) {
      latestRowIds.push(latestRowId);
    }
  }

  return latestRowIds;
}

function passTimeUntil(rowId: string) {
  for (
    let elapsed = 0;
    elapsed < LONGEST_WAIT_MS && readLatestRowId() !== rowId;
    elapsed += STEP_MS
  ) {
    passTime(STEP_MS);
  }

  expect(readLatestRowId()).toBe(rowId);
}

function readLatestRowId(): string | undefined {
  return Array.from(
    document.querySelectorAll<HTMLElement>("[data-chat-row]")
  ).at(-1)?.dataset.chatRow;
}

function findThread(): HTMLElement {
  const thread = document.querySelector<HTMLElement>(
    "[data-scroll-restoration-id]"
  );

  if (!thread) {
    throw new Error("The chat is not on the screen.");
  }

  return thread;
}

function renderChat() {
  const rootRoute = createRootRoute({
    component: () => (
      <DailyWordChat
        dailyWords={{ utcDay: UTC_DAY, words: DAILY_WORDS }}
        renderCardAction={() => null}
        renderSheetActions={(word) => <span>Actions for {word.word}</span>}
      />
    ),
  });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory(),
  });

  return render(<RouterProvider router={router} />);
}
