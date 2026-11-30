import { describe, expect, test, vi } from "vitest";
import { z } from "zod";
import { createLocalStore } from "@/lib/local-store";

const COUNTER_KEY = "test:counter";

function createCounterStore() {
  return createLocalStore({
    key: COUNTER_KEY,
    schema: z.object({ count: z.number() }),
    fallback: { count: 0 },
  });
}

describe("createLocalStore", () => {
  test("reads the fallback when nothing is stored", () => {
    expect(createCounterStore().read()).toEqual({ count: 0 });
  });

  test("reads a valid stored value", () => {
    window.localStorage.setItem(COUNTER_KEY, JSON.stringify({ count: 4 }));

    expect(createCounterStore().read()).toEqual({ count: 4 });
  });

  test("falls back when the stored value is damaged or invalid", () => {
    window.localStorage.setItem(COUNTER_KEY, "{not json");
    expect(createCounterStore().read()).toEqual({ count: 0 });

    window.localStorage.setItem(COUNTER_KEY, JSON.stringify({ count: "4" }));
    expect(createCounterStore().read()).toEqual({ count: 0 });
  });

  test("writes values as JSON and keeps returning the same snapshot", () => {
    const counterStore = createCounterStore();

    counterStore.write({ count: 2 });

    expect(window.localStorage.getItem(COUNTER_KEY)).toBe('{"count":2}');
    expect(counterStore.read()).toBe(counterStore.read());
  });

  test("notifies subscribers of writes and resets until they unsubscribe", () => {
    const counterStore = createCounterStore();
    const listener = vi.fn();
    const unsubscribe = counterStore.subscribe(listener);

    counterStore.write({ count: 1 });
    counterStore.reset();
    unsubscribe();
    counterStore.write({ count: 5 });

    expect(listener).toHaveBeenCalledTimes(2);
  });

  test("removes the stored value on reset", () => {
    const counterStore = createCounterStore();

    counterStore.write({ count: 3 });
    counterStore.reset();

    expect(window.localStorage.getItem(COUNTER_KEY)).toBeNull();
    expect(counterStore.read()).toEqual({ count: 0 });
  });

  test("keeps working in memory when localStorage refuses writes", () => {
    const counterStore = createCounterStore();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    counterStore.write({ count: 7 });

    expect(counterStore.read()).toEqual({ count: 7 });
  });
});
