import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { dayjs } from "@/lib/dayjs";
import { DailyWordChat } from "@/modules/daily-words/components/daily-word-chat";
import { dailyChatStore } from "@/modules/daily-words/daily-chat";
import { createDailyChat } from "@/modules/daily-words/utils/create-daily-chat";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const UTC_DAY = "2026-11-29";
const MORNING = dayjs("2026-11-29T09:41:00");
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
    meanings: ["Quick and full of energy.", "Busy, as of trade."],
    examples: [
      "We went for a brisk walk along the seafront before breakfast.",
      "Business at the market stall was brisk all morning.",
    ],
  },
];

describe("createDailyChat", () => {
  test("opens with a greeting and the first word", () => {
    const chat = createDailyChat(DAILY_WORDS, [], MORNING);

    expect(chat.messages.map((message) => message.kind)).toEqual([
      "text",
      "word",
    ]);
    expect(chat.replyOptions).toEqual(["examples", "next"]);
  });

  test("greets the reader by the time of day the chat started", () => {
    expect(readGreeting(9)).toBe(
      "Morning! You’ve got two words today. Here’s the first."
    );
    expect(readGreeting(12)).toContain("Afternoon!");
    expect(readGreeting(18)).toContain("Evening!");
  });

  test("answers each reply, then says goodbye after the last word", () => {
    const chat = createDailyChat(
      DAILY_WORDS,
      ["examples", "next", "finish"],
      MORNING
    );

    expect(
      chat.messages.map((message) => `${message.sender} ${message.kind}`)
    ).toEqual([
      "vee text",
      "vee word",
      "reader text",
      "vee example",
      "vee example",
      "reader text",
      "vee text",
      "vee word",
      "reader text",
      "vee text",
      "vee sticker",
    ]);
    expect(chat.replyOptions).toEqual([]);
  });

  test("ignores saved replies that do not fit the conversation", () => {
    expect(
      createDailyChat(DAILY_WORDS, ["finish", "examples", "examples"], MORNING)
        .messages
    ).toHaveLength(5);
    expect(
      createDailyChat(DAILY_WORDS, ["next", "finish", "next"], MORNING).messages
    ).toHaveLength(8);
  });

  test("gives every message its own id", () => {
    const { messages } = createDailyChat(
      DAILY_WORDS,
      ["examples", "next", "examples", "finish"],
      MORNING
    );

    expect(new Set(messages.map((message) => message.id)).size).toBe(
      messages.length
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

  test("shows the reply, then typing, then the answer", async () => {
    renderChat();
    const askForExamples = await screen.findByRole("button", {
      name: "Use it in a sentence",
    });

    vi.useFakeTimers();
    fireEvent.click(askForExamples);

    expect(screen.getByText("You:").parentElement?.textContent).toBe(
      "You: Use it in a sentence"
    );
    expect(screen.getByText("Vee is typing")).toBeDefined();
    expect(screen.queryByText(/thatched roof/)).toBeNull();

    act(() => vi.advanceTimersByTime(1000));

    expect(screen.queryByText("Vee is typing")).toBeNull();
    expect(screen.getByText(/thatched roof/)).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Use it in a sentence" })
    ).toBeNull();
  });

  test("remembers when the chat started", async () => {
    renderChat();
    await screen.findByText("Two words for today");

    expect(dailyChatStore.read()).toMatchObject({
      chatKey: `${UTC_DAY} quaint brisk`,
      replies: [],
    });
  });

  test("picks the conversation up where it was left", async () => {
    dailyChatStore.write({
      chatKey: `${UTC_DAY} quaint brisk`,
      startedAt: MORNING.toISOString(),
      replies: ["next"],
    });
    renderChat();

    expect(await screen.findByText("Today 9:41")).toBeDefined();
    expect(screen.getByRole("heading", { name: "brisk" })).toBeDefined();
    expect(screen.getByText("+ 1 more meaning")).toBeDefined();
    expect(screen.getByRole("button", { name: "Got it" })).toBeDefined();
  });

  test("starts again when the day's words change", async () => {
    dailyChatStore.write({
      chatKey: "2026-11-28 tiny midnight",
      startedAt: MORNING.toISOString(),
      replies: ["next", "finish"],
    });
    renderChat();

    expect(
      await screen.findByRole("button", { name: "Next word" })
    ).toBeDefined();
    expect(screen.queryByText("You:")).toBeNull();
  });

  test("opens a word's details and turns to the others", async () => {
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
    renderChat();

    const details = await screen.findByRole("button", {
      name: "Details for quaint",
    });
    const listen = screen.getByRole("button", { name: "Listen to quaint" });

    expect(listen.textContent).toBe("");
    expect(listen.nextElementSibling).toBe(details);
  });
});

function readGreeting(hour: number): string | undefined {
  const [greeting] = createDailyChat(
    DAILY_WORDS,
    [],
    MORNING.hour(hour)
  ).messages;

  return greeting?.kind === "text" ? greeting.text : undefined;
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
