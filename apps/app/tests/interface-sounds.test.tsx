import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { SoundsSetting } from "@/modules/sounds/components/sounds-setting";
import { changeSoundsEnabled, soundsStore } from "@/modules/sounds/sounds";

describe("interface sounds", () => {
  beforeEach(() => {
    soundsStore.reset();
  });

  test("are on until someone turns them off", () => {
    expect(soundsStore.read()).toBe(true);
  });

  test("stay off after a reload once turned off", async () => {
    changeSoundsEnabled(false);

    vi.resetModules();
    const reloadedModule = await import("@/modules/sounds/sounds");

    expect(reloadedModule.soundsStore.read()).toBe(false);
  });

  test("fall back to on when the saved setting is damaged", async () => {
    window.localStorage.setItem("vocab:sounds", JSON.stringify("loud"));

    vi.resetModules();
    const reloadedModule = await import("@/modules/sounds/sounds");

    expect(reloadedModule.soundsStore.read()).toBe(true);
  });

  test("switch off from preferences, even where the browser cannot play audio", () => {
    render(<SoundsSetting />);

    const soundsSwitch = screen.getByRole("switch", {
      name: "Interface sounds",
    });

    expect(soundsSwitch.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(soundsSwitch);

    expect(soundsSwitch.getAttribute("aria-checked")).toBe("false");
    expect(soundsStore.read()).toBe(false);
  });
});
