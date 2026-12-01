import { newDate } from "date-fns-jalali";
import { describe, expect, it } from "vitest";
import { getJalaliMonth, groupCheckinsByJalaliDay, moveJalaliMonth } from "./calendar-utils";

describe("Jalali calendar utilities", () => {
  it("uses Jalali month names, Persian digits, and correct month lengths", () => {
    const esfand = getJalaliMonth(newDate(1403, 11, 15));
    const farvardin = getJalaliMonth(newDate(1404, 0, 15));

    expect(esfand.title).toBe("اسفند ۱۴۰۳");
    expect(esfand.daysInMonth).toBe(30);
    expect(farvardin.title).toBe("فروردین ۱۴۰۴");
    expect(farvardin.daysInMonth).toBe(31);
  });

  it("moves across the Jalali year boundary", () => {
    const nextMonth = moveJalaliMonth(newDate(1403, 11, 15), 1);

    expect(getJalaliMonth(nextMonth).title).toBe("فروردین ۱۴۰۴");
  });

  it("groups check-ins by their Jalali day and excludes adjacent months", () => {
    const displayedMonth = newDate(1404, 0, 1);
    const checkins = [
      newDate(1404, 0, 2, 8).toISOString(),
      newDate(1404, 0, 2, 18).toISOString(),
      newDate(1403, 11, 29, 8).toISOString(),
    ];

    expect(groupCheckinsByJalaliDay(checkins, displayedMonth)).toEqual({ 2: 2 });
  });

  it("groups the naive UTC spelling and the Z spelling of one instant on the same day", () => {
    // The API stores naive UTC. Read as the device's local time, a late-evening
    // UTC entry landed on the next Jalali day and the day it happened on showed
    // nothing at all.
    const displayedMonth = newDate(1405, 7, 1); // Aban 1405 — both spellings fall inside it
    const checkins = ["2026-10-31T21:00:00", "2026-10-31T21:00:00Z"];

    const days = groupCheckinsByJalaliDay(checkins, displayedMonth);

    expect(Object.values(days).reduce((sum, count) => sum + count, 0)).toBe(2);
    expect(Object.keys(days)).toHaveLength(1);
  });
});
