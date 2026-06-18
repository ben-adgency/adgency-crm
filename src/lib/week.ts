// Calendar-week helpers. A "week" is identified by the Monday (UTC midnight)
// that starts it. Tasks store that Monday in `weekStart`.

const DAY = 24 * 60 * 60 * 1000;

/** Returns the UTC Monday 00:00 for the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  // getUTCDay: 0 = Sun ... 6 = Sat. Shift so Monday = 0.
  const dow = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - dow * DAY);
}

/** Monday of the current week. */
export function currentWeekStart(): Date {
  return startOfWeek(new Date());
}

export function addWeeks(weekStart: Date, n: number): Date {
  return new Date(weekStart.getTime() + n * 7 * DAY);
}

/** ISO 8601 week number + year, e.g. { year: 2026, week: 25 }. */
export function isoWeek(weekStart: Date): { year: number; week: number } {
  // Use the Thursday of this week to determine the ISO year/week.
  const thursday = new Date(weekStart.getTime() + 3 * DAY);
  const year = thursday.getUTCFullYear();
  const firstThursday = (() => {
    const jan4 = new Date(Date.UTC(year, 0, 4));
    return new Date(startOfWeek(jan4).getTime() + 3 * DAY);
  })();
  const week =
    1 + Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * DAY));
  return { year, week };
}

/** Display label like "CW 25 · 2026". */
export function weekLabel(weekStart: Date): string {
  const { year, week } = isoWeek(weekStart);
  return `CW ${week} · ${year}`;
}

/** Range label like "15–21 Jun". */
export function weekRangeLabel(weekStart: Date): string {
  const end = new Date(weekStart.getTime() + 6 * DAY);
  const fmt = (d: Date, withMonth: boolean) =>
    d.toLocaleDateString("en-GB", {
      day: "numeric",
      ...(withMonth ? { month: "short" } : {}),
      timeZone: "UTC",
    });
  const sameMonth = weekStart.getUTCMonth() === end.getUTCMonth();
  return `${fmt(weekStart, !sameMonth)} – ${fmt(end, true)}`;
}

/** Parse a "YYYY-MM-DD" Monday string into a Date (UTC). */
export function parseWeekParam(value: string | null | undefined): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : startOfWeek(d);
}

/** Serialize a week Monday to "YYYY-MM-DD" for URLs. */
export function weekParam(weekStart: Date): string {
  return weekStart.toISOString().slice(0, 10);
}
