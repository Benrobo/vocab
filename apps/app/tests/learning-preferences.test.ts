import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  learningPreferencesStore,
  updateLearningPreferences,
} from "@/modules/preferences/learning-preferences";

describe("learning preferences", () => {
  beforeEach(() => {
    learningPreferencesStore.reset();
  });

  test("default to one word a day", () => {
    expect(learningPreferencesStore.read()).toEqual({ dailyWordCount: 1 });
  });

  test("save a changed daily word count in localStorage", () => {
    updateLearningPreferences({ dailyWordCount: 3 });

    expect(learningPreferencesStore.read().dailyWordCount).toBe(3);
    expect(
      JSON.parse(
        window.localStorage.getItem("vocab:learning-preferences") ?? "null"
      )
    ).toEqual({ dailyWordCount: 3 });
  });

  test("read the saved preferences back after a reload", async () => {
    updateLearningPreferences({ dailyWordCount: 6 });

    vi.resetModules();
    const reloadedModule = await import(
      "@/modules/preferences/learning-preferences"
    );

    expect(reloadedModule.learningPreferencesStore.read()).toEqual({
      dailyWordCount: 6,
    });
  });

  test("fall back to the default when the saved count is out of range", async () => {
    window.localStorage.setItem(
      "vocab:learning-preferences",
      JSON.stringify({ dailyWordCount: 99 })
    );

    vi.resetModules();
    const reloadedModule = await import(
      "@/modules/preferences/learning-preferences"
    );

    expect(reloadedModule.learningPreferencesStore.read()).toEqual({
      dailyWordCount: 1,
    });
  });
});
