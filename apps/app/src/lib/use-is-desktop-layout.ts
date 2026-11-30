import { useSyncExternalStore } from "react";

const DESKTOP_LAYOUT_QUERY = "(min-width: 64rem)";

export function useIsDesktopLayout(): boolean {
  return useSyncExternalStore(
    subscribeToDesktopLayout,
    readDesktopLayout,
    () => false
  );
}

function subscribeToDesktopLayout(onChange: () => void): () => void {
  if (typeof window.matchMedia !== "function") {
    return () => undefined;
  }

  const query = window.matchMedia(DESKTOP_LAYOUT_QUERY);
  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

function readDesktopLayout(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia(DESKTOP_LAYOUT_QUERY).matches
  );
}
