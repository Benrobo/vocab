import { describe, expect, test } from "vitest";
import { shapeSoundWave } from "@/modules/vocabulary/utils/shape-sound-wave";

describe("the sound wave on the listen button", () => {
  test("always looks the same for a word and differs between words", () => {
    expect(shapeSoundWave("quaint", 12, 18)).toEqual(
      shapeSoundWave("quaint", 12, 18)
    );
    expect(shapeSoundWave("quaint", 12, 18)).not.toEqual(
      shapeSoundWave("brisk", 12, 18)
    );
  });

  test("draws the bars it is asked for, within the height it is given", () => {
    const bars = shapeSoundWave("ebullient", 56, 26);

    expect(bars).toHaveLength(56);

    for (const { height } of bars) {
      expect(height).toBeGreaterThanOrEqual(4);
      expect(height).toBeLessThanOrEqual(26);
    }
  });
});
