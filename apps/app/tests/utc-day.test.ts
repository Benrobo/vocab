import { describe, expect, test } from "vitest";
import { dayjs } from "@/lib/dayjs";
import { formatShortUtcDay, formatUtcDay, toUtcDay } from "@/utils/utc-day";

describe("UTC days", () => {
  test("names the day by its UTC date", () => {
    expect(toUtcDay(dayjs.utc("2026-11-29T00:00:00Z"))).toBe("2026-11-29");
    expect(toUtcDay(dayjs.utc("2026-11-29T23:59:59Z"))).toBe("2026-11-29");
  });

  test("uses UTC rather than the local offset", () => {
    expect(toUtcDay(dayjs("2026-11-29T21:30:00-05:00"))).toBe("2026-11-30");
    expect(toUtcDay(dayjs("2026-11-30T01:30:00+03:00"))).toBe("2026-11-29");
  });

  test("formats a UTC day for display, in full or shortened", () => {
    expect(formatUtcDay("2026-11-29")).toBe("Sunday 29 November");
    expect(formatShortUtcDay("2026-11-29")).toBe("Sun 29 Nov");
  });
});
