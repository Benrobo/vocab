import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

const GLIDE_TIMING: KeyframeAnimationOptions = {
  duration: 520,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  composite: "add",
};

export function glideFrom(element: Element, offsetY: number): void {
  if (
    offsetY === 0 ||
    prefersReducedMotion() ||
    typeof element.animate !== "function"
  ) {
    return;
  }

  element.animate(
    { transform: [`translateY(${offsetY}px)`, "translateY(0)"] },
    GLIDE_TIMING
  );
}
