/**
 * Conversion between a stored timestamp and what an `<input type="date">` speaks.
 *
 * Shared by the admin and coach portals: the program sheet, the membership
 * sheet and the athlete intake all seed a Gregorian `YYYY-MM-DD` value while the
 * hint under the field shows the Jalali day. `formatDate` in `lib/utils`
 * already renders Jalali through `Intl`, so no second date library is needed.
 */
import { formatDate } from "./utils";

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toInputValue(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * `YYYY-MM-DD` for `<input type="date">`, taken off the front of the stored
 * value rather than through `Date` — a UTC-midnight timestamp read in a
 * negative-offset timezone would otherwise land on the previous day.
 */
export function toDateInput(value?: string | null): string {
  if (!value) return "";
  const head = value.slice(0, 10);
  return DATE_INPUT_PATTERN.test(head) ? head : "";
}

/** Parses a date-input value as a *local* calendar date, so no offset shifts it. */
export function parseDateInput(value: string): Date | null {
  if (!DATE_INPUT_PATTERN.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** The Jalali reading of a date-input value, for the hint under the field. */
export function jalaliHint(value: string): string | undefined {
  const date = parseDateInput(value);
  return date ? formatDate(date) : undefined;
}

export function addDaysToDateInput(value: string, days: number): string {
  const date = parseDateInput(value);
  if (!date) return "";
  date.setDate(date.getDate() + days);
  return toInputValue(date);
}

export function todayDateInput(): string {
  return toInputValue(new Date());
}
