import { describe, expect, test } from "vitest";
import { dayjs, formatUtcDay, toUtcDay } from "@/utils/date";

describe("dates", () => {
  test("name the day by its UTC date, not the local one", () => {
    expect(toUtcDay(dayjs("2026-11-29T21:30:00-05:00"))).toBe("2026-11-30");
    expect(toUtcDay(dayjs("2026-11-30T01:30:00+03:00"))).toBe("2026-11-29");
  });

  test("show a day in full", () => {
    expect(formatUtcDay("2026-11-29")).toBe("Sunday 29 November");
  });
});
