import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

export const soundsStore = createLocalStore<boolean>({
  key: "vocab:sounds",
  schema: z.boolean(),
  fallback: true,
});

export function useSoundsEnabled(): boolean {
  return useLocalStore(soundsStore);
}

export function changeSoundsEnabled(isEnabled: boolean): void {
  soundsStore.write(isEnabled);
}
