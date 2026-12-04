import { describe, expect, it } from "vitest";

import { describeDraft } from "./describe";
import { parseFlyerRow } from "@/lib/prayer-schedule";

describe("describeDraft", () => {
  it("summarizes a program with its schedule and last date", () => {
    expect(
      describeDraft({
        kind: "program",
        title: "Youth Halaqa",
        description: "Weekly halaqa for ages 12-18.",
        scheduleText: "Every Saturday after Maghrib",
        iconKey: "users",
        endsOn: "2026-12-12",
      })
    ).toBe(
      'Program "Youth Halaqa" (Every Saturday after Maghrib): Weekly halaqa for ages 12-18. Shown on the website until Dec 12, 2026.'
    );
  });

  it("keeps the one-time event summary unchanged", () => {
    expect(describeDraft({ kind: "event", title: "Open House", startAt: "2026-11-21T17:00:00.000Z" })).toBe(
      'Event "Open House", Sat, Nov 21, 12:00 PM.'
    );
  });

  it("names the days copied from the day before in a timetable approval message", () => {
    const row = parseFlyerRow("4:33a 4:51a 5:15a 6:10a 12:46p 1:00p 4:28p 5:25p 5:45p 7:21p 8:42p 9:00p");
    const days = Array.from({ length: 31 }, (_, i) => ({ day: i + 1, ...row }));
    const text = describeDraft({ kind: "monthly_schedule", month: "2026-12", days, warnings: [], copiedDays: [31] });

    expect(text).toContain("December 2026 prayer timetable, 31 days.");
    expect(text).toContain("these days reuse the day before's times: day 31.");
    expect(describeDraft({ kind: "monthly_schedule", month: "2026-12", days, warnings: [], copiedDays: [14, 31] })).toContain(
      "days 14 and 31."
    );
    expect(describeDraft({ kind: "monthly_schedule", month: "2026-12", days, warnings: [], copiedDays: [] })).not.toContain(
      "reuse"
    );
  });
});
