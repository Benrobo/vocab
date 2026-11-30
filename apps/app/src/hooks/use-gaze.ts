import { type RefObject, useEffect, useRef } from "react";

const POINTER_ATTENTION_MS = 2500;
const SHORTEST_GLANCE_MS = 900;
const LONGEST_GLANCE_MS = 3400;
const LOOK_AHEAD_CHANCE = 0.5;
const GLANCE_DISTANCE = 0.75;

type Gaze = { x: number; y: number };

export function useGaze<Watcher extends HTMLElement | SVGElement>(
  isWatching: boolean
): RefObject<Watcher | null> {
  const watcherRef = useRef<Watcher>(null);

  useEffect(
    () =>
      isWatching && watcherRef.current
        ? watchPointer(watcherRef.current)
        : undefined,
    [isWatching]
  );

  return watcherRef;
}

function watchPointer(watcher: HTMLElement | SVGElement): () => void {
  let glanceTimer = window.setTimeout(glanceAround, POINTER_ATTENTION_MS);

  function look({ x, y }: Gaze) {
    watcher.style.setProperty("--gaze-x", x.toFixed(3));
    watcher.style.setProperty("--gaze-y", y.toFixed(3));
  }

  function followPointer(event: PointerEvent) {
    const watcherBox = watcher.getBoundingClientRect();

    if (watcherBox.width === 0) {
      return;
    }

    look(findGazeTowards(watcherBox, event));
    window.clearTimeout(glanceTimer);
    glanceTimer = window.setTimeout(glanceAround, POINTER_ATTENTION_MS);
  }

  function glanceAround() {
    look(pickGlance());
    glanceTimer = window.setTimeout(
      glanceAround,
      SHORTEST_GLANCE_MS +
        Math.random() * (LONGEST_GLANCE_MS - SHORTEST_GLANCE_MS)
    );
  }

  window.addEventListener("pointermove", followPointer, { passive: true });
  window.addEventListener("pointerdown", followPointer, { passive: true });

  return () => {
    window.clearTimeout(glanceTimer);
    window.removeEventListener("pointermove", followPointer);
    window.removeEventListener("pointerdown", followPointer);
  };
}

function findGazeTowards(
  watcherBox: DOMRect,
  { clientX, clientY }: PointerEvent
): Gaze {
  const offsetX = clientX - (watcherBox.left + watcherBox.width / 2);
  const offsetY = clientY - (watcherBox.top + watcherBox.height / 2);
  const reach = Math.hypot(offsetX, offsetY) + watcherBox.width;

  return { x: offsetX / reach, y: offsetY / reach };
}

function pickGlance(): Gaze {
  if (Math.random() < LOOK_AHEAD_CHANCE) {
    return { x: 0, y: 0 };
  }

  const direction = Math.random() * 2 * Math.PI;

  return {
    x: Math.cos(direction) * GLANCE_DISTANCE,
    y: Math.sin(direction) * GLANCE_DISTANCE,
  };
}
