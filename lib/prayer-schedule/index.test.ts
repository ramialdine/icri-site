import { describe, expect, it } from "vitest";

import { daysInMonth, fillMissingDays, flyerTimeTo24, parseFlyerRow } from ".";
import { september2026 } from "./fixtures/september-2026";

describe("flyerTimeTo24", () => {
  it("converts flyer times to 24-hour format", () => {
    expect(flyerTimeTo24("4:33a")).toBe("04:33");
    expect(flyerTimeTo24("12:46p")).toBe("12:46");
    expect(flyerTimeTo24("12:05a")).toBe("00:05");
    expect(flyerTimeTo24("1:00p")).toBe("13:00");
    expect(flyerTimeTo24("9:00 PM")).toBe("21:00");
  });

  it("rejects malformed times", () => {
    expect(() => flyerTimeTo24("25:00")).toThrow();
    expect(() => flyerTimeTo24("13:00p")).toThrow();
    expect(() => flyerTimeTo24("5:3a")).toThrow();
  });
});

describe("parseFlyerRow", () => {
  it("parses a printed row into named 24-hour columns", () => {
    expect(parseFlyerRow(september2026[23])).toEqual({
      fajr18: "05:01",
      fajrNA: "05:18",
      fajrIqama: "05:30",
      sunrise: "06:33",
      dhuhr: "12:39",
      dhuhrIqama: "13:00",
      asrShafi: "16:04",
      asrHanafi: "16:55",
      asrIqama: "17:15",
      maghrib: "18:43",
      isha: "20:00",
      ishaIqama: "20:15",
    });
  });

  it("parses every row of the September 2026 flyer", () => {
    for (let day = 1; day <= 30; day += 1) {
      expect(() => parseFlyerRow(september2026[day])).not.toThrow();
    }
  });

  it("rejects rows with the wrong number of columns", () => {
    expect(() => parseFlyerRow("4:33a 4:51a")).toThrow(/expected 12/);
  });
});

describe("daysInMonth", () => {
  it("handles month lengths and leap years", () => {
    expect(daysInMonth("2026-09")).toBe(30);
    expect(daysInMonth("2026-10")).toBe(31);
    expect(daysInMonth("2028-02")).toBe(29);
  });
});

describe("fillMissingDays", () => {
  const day = (n: number, fajr18: string) => ({ day: n, ...parseFlyerRow(`${fajr18} 4:51a 5:15a 6:10a 12:46p 1:00p 4:28p 5:25p 5:45p 7:21p 8:42p 9:00p`) });

  it("copies a missing trailing day from the day before and reports it", () => {
    const given = Array.from({ length: 30 }, (_, i) => day(i + 1, `4:${String(10 + i).padStart(2, "0")}a`));
    const { days, copiedDays } = fillMissingDays("2026-12", given);

    expect(days).toHaveLength(31);
    expect(copiedDays).toEqual([31]);
    expect(days[30]).toEqual({ ...given[29], day: 31 });
  });

  it("chains copies across consecutive gaps and leaves complete months alone", () => {
    const { days, copiedDays } = fillMissingDays("2026-02", [day(1, "5:00a"), day(2, "5:01a"), day(5, "5:04a")]);
    expect(copiedDays).toEqual([3, 4, ...Array.from({ length: 23 }, (_, i) => i + 6)]);
    expect(days[3]).toEqual({ ...day(2, "5:01a"), day: 4 });
    expect(days[27]).toEqual({ ...day(5, "5:04a"), day: 28 });

    const full = Array.from({ length: 28 }, (_, i) => day(i + 1, "5:00a"));
    expect(fillMissingDays("2026-02", full)).toEqual({ days: full, copiedDays: [] });
  });

  it("throws when day 1 is missing", () => {
    expect(() => fillMissingDays("2026-12", [day(2, "5:00a")])).toThrow(/Day 1 is missing/);
  });
});
