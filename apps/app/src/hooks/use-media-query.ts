import { useCallback, useSyncExternalStore } from "react";

const DESKTOP_LAYOUT_QUERY = "(min-width: 64rem)";
const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function useIsDesktopLayout(): boolean {
  return useMediaQuery(DESKTOP_LAYOUT_QUERY);
}

export function usePrefersDarkMode(): boolean {
  return useMediaQuery(DARK_MODE_QUERY);
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);

      return () => mediaQuery.removeEventListener("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches
  );
}
