const LOOK_AHEAD_CHANCE = 0.5;
const GLANCE_DISTANCE = 0.75;

export type Gaze = { x: number; y: number };

export function findGazeTowards(
  watcherBox: DOMRectReadOnly,
  point: { x: number; y: number }
): Gaze {
  const offsetX = point.x - (watcherBox.left + watcherBox.width / 2);
  const offsetY = point.y - (watcherBox.top + watcherBox.height / 2);
  const reach = Math.hypot(offsetX, offsetY) + watcherBox.width;

  return { x: offsetX / reach, y: offsetY / reach };
}

export function pickGlance(random: () => number = Math.random): Gaze {
  if (random() < LOOK_AHEAD_CHANCE) {
    return { x: 0, y: 0 };
  }

  const direction = random() * 2 * Math.PI;

  return {
    x: Math.cos(direction) * GLANCE_DISTANCE,
    y: Math.sin(direction) * GLANCE_DISTANCE,
  };
}
