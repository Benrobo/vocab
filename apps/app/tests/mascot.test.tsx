import { fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { Mascot } from "@/components/mascot";
import { findGazeTowards, pickGlance } from "@/utils/gaze";

const WATCHER_BOX = new DOMRect(100, 100, 100, 100);

describe("Mascot", () => {
  test("turns its eyes towards the pointer", () => {
    const mascot = renderMascot(<Mascot />);

    fireEvent.pointerMove(window, { clientX: 900, clientY: 150 });
    expect(readGaze(mascot, "--gaze-x")).toBeGreaterThan(0.5);
    expect(readGaze(mascot, "--gaze-y")).toBe(0);

    fireEvent.pointerMove(window, { clientX: 150, clientY: 0 });
    expect(readGaze(mascot, "--gaze-x")).toBe(0);
    expect(readGaze(mascot, "--gaze-y")).toBeLessThan(0);
  });

  test("ignores the pointer while asleep", () => {
    const mascot = renderMascot(<Mascot mood="sleepy" />);

    fireEvent.pointerMove(window, { clientX: 900, clientY: 150 });
    expect(mascot.style.getPropertyValue("--gaze-x")).toBe("");
  });
});

describe("gaze", () => {
  test("looks further the further away something is, up to a limit", () => {
    const nearby = findGazeTowards(WATCHER_BOX, { x: 200, y: 150 });
    const faraway = findGazeTowards(WATCHER_BOX, { x: 4000, y: 150 });

    expect(findGazeTowards(WATCHER_BOX, { x: 150, y: 150 })).toEqual({
      x: 0,
      y: 0,
    });
    expect(nearby.x).toBeLessThan(faraway.x);
    expect(faraway.x).toBeLessThan(1);
  });

  test("glances either straight ahead or off to one side", () => {
    const sideways = pickGlance(() => 0.5);

    expect(pickGlance(() => 0)).toEqual({ x: 0, y: 0 });
    expect(sideways.x).toBeLessThan(0);
    expect(sideways.y).toBeCloseTo(0);
  });
});

function renderMascot(mascot: ReactElement) {
  const figure = render(mascot).container.querySelector("svg");

  if (!figure) {
    throw new Error("The mascot did not render.");
  }

  figure.getBoundingClientRect = () => WATCHER_BOX;

  return figure;
}

function readGaze(mascot: SVGSVGElement, direction: string) {
  return Number(mascot.style.getPropertyValue(direction));
}
