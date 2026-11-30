import { describe, expect, test, vi } from "vitest";
import { LocalStorageAdapter } from "@/lib/storage/local-storage";
import { StorageAdapter } from "@/lib/storage/storage-adapter";

class SlowAdapter extends StorageAdapter {
  readonly saved = new Map<string, unknown>([["count", 1]]);

  protected async readAll() {
    await Promise.resolve();
    return this.saved;
  }

  protected async saveOne(key: string, value: unknown) {
    await Promise.resolve();
    this.saved.set(key, value);
  }

  protected async deleteOne(key: string) {
    await Promise.resolve();
    this.saved.delete(key);
  }
}

describe("localStorage", () => {
  test("keeps a value after a reload, until it is removed", async () => {
    const storage = new LocalStorageAdapter();

    storage.set("count", 2);
    expect(await readCountAfterReload()).toBe(2);

    storage.remove("count");
    expect(storage.get("count")).toBeUndefined();
    expect(await readCountAfterReload()).toBeUndefined();
  });

  test("ignores a damaged value", async () => {
    window.localStorage.setItem("count", "{not json");

    expect(await readCountAfterReload()).toBeUndefined();
  });

  test("keeps working when the browser refuses to save", () => {
    const storage = new LocalStorageAdapter();

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    storage.set("count", 7);

    expect(storage.get("count")).toBe(7);
  });
});

describe("any storage adapter", () => {
  test("reads instantly and saves later, even when it is async", async () => {
    const storage = new SlowAdapter();

    await storage.load();
    expect(storage.get("count")).toBe(1);

    storage.set("count", 2);
    expect(storage.get("count")).toBe(2);
    expect(storage.saved.get("count")).toBe(1);
    await vi.waitFor(() => expect(storage.saved.get("count")).toBe(2));

    storage.remove("count");
    expect(storage.get("count")).toBeUndefined();
    await vi.waitFor(() => expect(storage.saved.size).toBe(0));
  });

  test("tells subscribers about changes until they unsubscribe", () => {
    const storage = new SlowAdapter();
    const listener = vi.fn();
    const unsubscribe = storage.subscribe(listener);

    storage.set("count", 2);
    storage.remove("count");
    unsubscribe();
    storage.set("count", 3);

    expect(listener).toHaveBeenCalledTimes(2);
  });
});

async function readCountAfterReload() {
  const reloadedStorage = new LocalStorageAdapter();

  await reloadedStorage.load();

  return reloadedStorage.get("count");
}
