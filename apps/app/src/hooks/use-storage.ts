import { useMemo, useSyncExternalStore } from "react";
import type { z } from "zod";
import { storage } from "@/lib/storage";

export function useStorage<Value>(
  key: string,
  schema: z.ZodType<Value>
): [value: Value, save: (value: Value) => void] {
  const savedValue = useSyncExternalStore(storage.subscribe, () =>
    storage.get(key)
  );
  const value = useMemo(() => schema.parse(savedValue), [schema, savedValue]);

  return [value, (newValue) => storage.set(key, newValue)];
}
