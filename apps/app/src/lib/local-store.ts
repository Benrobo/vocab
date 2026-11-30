import { useSyncExternalStore } from "react";
import type { z } from "zod";

export type LocalStore<Value> = {
  read: () => Value;
  write: (value: Value) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
};

type LocalStoreOptions<Value> = {
  key: string;
  schema: z.ZodType<Value>;
  fallback: Value;
};

export function createLocalStore<Value>({
  key,
  schema,
  fallback,
}: LocalStoreOptions<Value>): LocalStore<Value> {
  const listeners = new Set<() => void>();
  let cachedValue: { current: Value } | null = null;

  const notifyListeners = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    read: () => {
      if (cachedValue === null) {
        const parsed = schema.safeParse(readStoredJson(key));
        cachedValue = { current: parsed.success ? parsed.data : fallback };
      }

      return cachedValue.current;
    },
    write: (value) => {
      cachedValue = { current: value };
      writeStoredJson(key, value);
      notifyListeners();
    },
    reset: () => {
      cachedValue = { current: fallback };
      removeStoredValue(key);
      notifyListeners();
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function useLocalStore<Value>(store: LocalStore<Value>): Value {
  return useSyncExternalStore(store.subscribe, store.read);
}

function readStoredJson(key: string): unknown {
  try {
    const storedText = window.localStorage.getItem(key);

    return storedText === null ? undefined : JSON.parse(storedText);
  } catch {
    return undefined;
  }
}

function writeStoredJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function removeStoredValue(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    return;
  }
}
