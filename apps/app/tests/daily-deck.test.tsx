import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { storage } from "@/lib/storage";
import { DailyWordDeck } from "@/modules/daily-words/components/daily-word-deck";

describe("the daily deck", () => {
  beforeEach(() => {
    saveWords(["quaint", "tiny"]);
  });

  test("sends a word to the back to see again, and clears the ones you got", () => {
    render(<DailyWordDeck />);

    swipe("Again");
    expect(storage.get("vocab:daily-selection")).toEqual({
      utcDay: "2026-11-29",
      wordIds: ["quaint", "tiny"],
      remainingWordIds: ["tiny", "quaint"],
    });

    swipe("Got it");
    expect(storage.get("vocab:daily-selection")).toMatchObject({
      remainingWordIds: ["quaint"],
    });
    expect(screen.getByRole("heading", { name: "Last one" })).toBeDefined();
  });

  test("says when the reader has finished, and lets them replay", () => {
    saveWords(["quaint", "tiny"], ["tiny"]);
    render(<DailyWordDeck />);

    swipe("Got it");
    expect(screen.getByText("That’s all for today")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(storage.get("vocab:daily-selection")).toMatchObject({
      remainingWordIds: ["quaint", "tiny"],
    });
  });

  test("carries on where the reader left off", () => {
    saveWords(["quaint", "tiny"], ["tiny"]);
    render(<DailyWordDeck />);

    expect(screen.getByRole("heading", { name: "Last one" })).toBeDefined();
  });

  test("starts again when the day's words change", () => {
    saveWords(["quaint", "tiny"], []);
    render(<DailyWordDeck />);
    expect(screen.getByRole("heading", { name: "All done" })).toBeDefined();

    act(() => saveWords(["meander", "sensible"]));
    expect(screen.getByRole("heading", { name: "Today" })).toBeDefined();
  });

  test("turns a card over and back", () => {
    render(<DailyWordDeck />);

    const frontButton = screen.getByRole("button", {
      name: "Show what quaint means",
    });
    const backButton = screen.getByRole("button", {
      name: "Back to the front of quaint",
      hidden: true,
    });

    fireEvent.click(frontButton);
    expect(frontButton.closest("[inert]")).not.toBeNull();
    expect(backButton.closest("[inert]")).toBeNull();

    fireEvent.click(backButton);
    expect(frontButton.closest("[inert]")).toBeNull();
  });
});

function swipe(name: "Again" | "Got it") {
  fireEvent.click(screen.getByRole("button", { name }));
}

function saveWords(wordIds: string[], remainingWordIds = wordIds) {
  storage.set("vocab:daily-selection", {
    utcDay: "2026-11-29",
    wordIds,
    remainingWordIds,
  });
}
