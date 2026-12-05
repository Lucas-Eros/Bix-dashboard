import { addDays, addMonths, weekdayOf } from "./time-zone";

/** A period as `yyyy-mm-dd` day keys; either end may be open. */
export type DayRange = { from?: string; to?: string };

export type RangePresetId = "last7Days" | "last30Days" | "last90Days" | "last12Months" | "allTime";

export type RangePreset = { id: RangePresetId; range: DayRange };

/** `yyyy-mm` of a day key. */
export function monthOf(dayKey: string): string {
  return dayKey.slice(0, 7);
}

/**
 * The weeks of a month for a calendar, Sunday first. Cells outside the month are `null`, so
 * every week has seven cells.
 */
export function monthWeeks(monthKey: string): (string | null)[][] {
  const first = `${monthKey}-01`;
  const last = addDays(`${addMonths(monthKey, 1)}-01`, -1);
  const cells: (string | null)[] = Array.from({ length: weekdayOf(first) }, () => null);
  for (let day = first; day <= last; day = addDays(day, 1)) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return weeks;
}

/** Keeps a day key inside the optional bounds. */
export function clampDay(dayKey: string, min?: string, max?: string): string {
  if (min && dayKey < min) return min;
  if (max && dayKey > max) return max;
  return dayKey;
}

/** The two picked days in order, whichever was picked first. */
export function orderedRange(first: string, second: string): Required<DayRange> {
  return first <= second ? { from: first, to: second } : { from: second, to: first };
}

export function isSameRange(a: DayRange, b: DayRange): boolean {
  return (a.from ?? null) === (b.from ?? null) && (a.to ?? null) === (b.to ?? null);
}

/**
 * Period shortcuts. The data is historical, so they count back from its last day, not from
 * today, and never start before its first day.
 */
export function rangePresets(firstDay: string | null, lastDay: string | null): RangePreset[] {
  const allTime: RangePreset = { id: "allTime", range: {} };
  if (!lastDay) return [allTime];

  const back = (days: number) => ({
    from: clampDay(addDays(lastDay, -(days - 1)), firstDay ?? undefined),
    to: lastDay,
  });
  const [year, month, day] = lastDay.split("-").map(Number) as [number, number, number];
  const yearBefore = new Date(Date.UTC(year - 1, month - 1, day + 1)).toISOString().slice(0, 10);

  return [
    { id: "last7Days", range: back(7) },
    { id: "last30Days", range: back(30) },
    { id: "last90Days", range: back(90) },
    {
      id: "last12Months",
      range: { from: clampDay(yearBefore, firstDay ?? undefined), to: lastDay },
    },
    allTime,
  ];
}
