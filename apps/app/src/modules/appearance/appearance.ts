import { z } from "zod";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

export const APPEARANCES = ["system", "light", "dark"] as const;

export type Appearance = (typeof APPEARANCES)[number];

export const appearanceStore = createLocalStore<Appearance>({
  key: "vocab:appearance",
  schema: z.enum(APPEARANCES),
  fallback: "system",
});

export function useAppearance(): Appearance {
  return useLocalStore(appearanceStore);
}

export function chooseAppearance(value: string): void {
  const appearance = APPEARANCES.find((option) => option === value);

  if (appearance) {
    appearanceStore.write(appearance);
  }
}

export function followAppearance(): () => void {
  applyAppearance(appearanceStore.read());

  return appearanceStore.subscribe(() => {
    applyAppearance(appearanceStore.read());
  });
}

function applyAppearance(appearance: Appearance): void {
  const rootElement = document.documentElement;

  if (appearance === "system") {
    rootElement.removeAttribute("data-appearance");
    return;
  }

  rootElement.setAttribute("data-appearance", appearance);
}
