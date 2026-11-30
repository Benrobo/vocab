import { findGazeTowards, type Gaze, pickGlance } from "@/utils/gaze";

const POINTER_ATTENTION_MS = 2500;
const SHORTEST_GLANCE_MS = 900;
const LONGEST_GLANCE_MS = 3400;

export function watchPointer(watcher: HTMLElement | SVGElement): () => void {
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

    look(findGazeTowards(watcherBox, { x: event.clientX, y: event.clientY }));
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
