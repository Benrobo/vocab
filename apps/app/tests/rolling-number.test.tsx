import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RollingNumber } from "@/components/rolling-number";

describe("RollingNumber", () => {
  test("shows the first number without rolling", () => {
    const { container } = render(<RollingNumber value={3} />);

    expect(screen.getByText("3")).toBeDefined();
    expect(container.firstElementChild?.hasAttribute("data-roll")).toBe(false);
    expect(container.querySelector("[aria-hidden]")).toBeNull();
  });

  test("rolls up when the number grows and down when it shrinks", () => {
    const { container, rerender } = render(<RollingNumber value={3} />);
    const rollingNumber = container.firstElementChild;

    rerender(<RollingNumber value={4} />);

    expect(rollingNumber?.getAttribute("data-roll")).toBe("up");
    expect(screen.getByText("4")).toBeDefined();
    expect(container.querySelector("[aria-hidden]")?.textContent).toBe("3");

    rerender(<RollingNumber value={2} />);

    expect(rollingNumber?.getAttribute("data-roll")).toBe("down");
    expect(screen.getByText("2")).toBeDefined();
    expect(container.querySelector("[aria-hidden]")?.textContent).toBe("4");
  });
});
