import { useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { z } from "zod";
import {
  usePrefersDarkMode,
  usePrefersReducedMotion,
} from "@/hooks/use-media-query";
import { useStorage } from "@/hooks/use-storage";

const appearanceSchema = z.enum(["system", "light", "dark"]).catch("system");

export type Appearance = z.infer<typeof appearanceSchema>;

export function useAppearance() {
  return useStorage("vocab:appearance", appearanceSchema);
}

export function useIsDarkMode(): boolean {
  const [appearance] = useAppearance();
  const prefersDarkMode = usePrefersDarkMode();

  return appearance === "system" ? prefersDarkMode : appearance === "dark";
}

export function useSwitchAppearance() {
  const [, saveAppearance] = useAppearance();
  const isMotionReduced = usePrefersReducedMotion();

  return (appearance: Appearance, button: HTMLElement) => {
    if (isMotionReduced || !("startViewTransition" in document)) {
      saveAppearance(appearance);
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const { style } = document.documentElement;

    style.setProperty("--spread-x", `${left + width / 2}px`);
    style.setProperty("--spread-y", `${top + height / 2}px`);
    document.startViewTransition(() => {
      flushSync(() => saveAppearance(appearance));
    });
  };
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
