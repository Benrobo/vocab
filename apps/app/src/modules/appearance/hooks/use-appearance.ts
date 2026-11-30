import { useLayoutEffect } from "react";
import { z } from "zod";
import { useStorage } from "@/hooks/use-storage";

const appearanceSchema = z.enum(["system", "light", "dark"]).catch("system");

export type Appearance = z.infer<typeof appearanceSchema>;

export function useAppearance() {
  return useStorage("vocab:appearance", appearanceSchema);
}

export function useApplyAppearance(): void {
  const [appearance] = useAppearance();

  useLayoutEffect(() => {
    const { documentElement } = document;

    if (appearance === "system") {
      documentElement.removeAttribute("data-appearance");
    } else {
      documentElement.setAttribute("data-appearance", appearance);
    }
  }, [appearance]);
}
