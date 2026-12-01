import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { storage } from "@/lib/storage";
import { loadDailyWords } from "@/modules/daily-words/daily-words";
import { finishOnboarding } from "@/modules/onboarding/onboarding";
import { routeTree } from "@/routeTree.gen";

describe("onboarding", () => {
  beforeEach(() => {
    storage.remove("vocab:onboarded");
    storage.remove("vocab:learning-preferences");
    storage.remove("vocab:daily-selection");
  });

  test("comes before every page, then picks words that match the answers", async () => {
    openApp("/preferences");

    fireEvent.click(await screen.findByRole("button", { name: "Get started" }));
    expect(screen.queryByRole("navigation")).toBeNull();

    pressContinue();
    expect(
      screen.getByRole("heading", { name: "How many words a day?" })
    ).toBeDefined();

    choose(/^Five words/);
    pressContinue();
    choose(/^Professional/);
    pressContinue();
    expect(storage.get("vocab:daily-selection")).toBeUndefined();

    fireEvent.click(screen.getByRole("button", { name: "Start with 5 words" }));
    expect(await screen.findByRole("heading", { name: "Today" })).toBeDefined();
    expect(storage.get("vocab:learning-preferences")).toEqual({
      dailyWordCount: 5,
      level: "professional",
    });
    expect(loadDailyWords().map((word) => word.level)).toEqual(
      Array.from({ length: 5 }, () => "professional")
    );
  });

  test("replaces any words picked before it", () => {
    loadDailyWords();
    finishOnboarding({ dailyWordCount: 2, level: "professional" });

    expect(loadDailyWords().map((word) => word.level)).toEqual([
      "professional",
      "professional",
    ]);
  });

  test("doesn't come back once it's done", async () => {
    storage.set("vocab:onboarded", true);
    openApp("/onboarding");

    expect(await screen.findByRole("heading", { name: "Today" })).toBeDefined();
  });
});

function openApp(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });

  render(<RouterProvider router={router} />);
}

function choose(name: RegExp) {
  fireEvent.click(screen.getByRole("radio", { name }));
}

function pressContinue() {
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
}
