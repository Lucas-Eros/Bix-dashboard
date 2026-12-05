/**
 * All calendar logic (day/month buckets, date filters) uses the business time zone,
 * so results don't depend on where the server runs.
 */
export const APP_TIME_ZONE = "America/Sao_Paulo";

const DAY_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function getZonedParts(timestamp: number): ZonedParts {
  const parts: Record<string, number> = {};
  for (const part of partsFormatter.formatToParts(new Date(timestamp))) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  return {
    year: parts.year ?? 0,
    month: parts.month ?? 0,
    day: parts.day ?? 0,
    hour: parts.hour ?? 0,
    minute: parts.minute ?? 0,
    second: parts.second ?? 0,
  };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** `yyyy-mm-dd` of the instant in the app time zone. */
export function toDayKey(timestamp: number): string {
  const { year, month, day } = getZonedParts(timestamp);
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** `yyyy-mm` of the instant in the app time zone. */
export function toMonthKey(timestamp: number): string {
  const { year, month } = getZonedParts(timestamp);
  return `${year}-${pad(month)}`;
}

export function isDayKey(value: string): boolean {
  const match = DAY_KEY_PATTERN.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** Offset between the app time zone wall clock and UTC at a given instant, in ms. */
function getOffsetMs(timestamp: number): number {
  const { year, month, day, hour, minute, second } = getZonedParts(timestamp);
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  return wallClockAsUtc - (timestamp - (timestamp % 1000));
}

/** Epoch ms of 00:00 on `dayKey` in the app time zone. */
export function startOfDay(dayKey: string): number {
  const match = DAY_KEY_PATTERN.exec(dayKey);
  if (!match) throw new Error(`Invalid day key: ${dayKey}`);
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  const utcGuess = Date.UTC(year, month - 1, day);
  const firstPass = utcGuess - getOffsetMs(utcGuess);
  return utcGuess - getOffsetMs(firstPass);
}

/** Epoch ms of the last millisecond of `dayKey` in the app time zone. */
export function endOfDay(dayKey: string): number {
  return startOfDay(addDays(dayKey, 1)) - 1;
}

/** Calendar arithmetic on day keys. */
export function addDays(dayKey: string, days: number): string {
  const match = DAY_KEY_PATTERN.exec(dayKey);
  if (!match) throw new Error(`Invalid day key: ${dayKey}`);
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day) + days * MS_PER_DAY);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Day of the week of a day key, 0 (Sunday) to 6 (Saturday). */
export function weekdayOf(dayKey: string): number {
  const [year, month, day] = dayKey.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Whole days between two day keys (`to - from`). */
export function daysBetween(from: string, to: string): number {
  const toUtc = (key: string) => {
    const [year, month, day] = key.split("-").map(Number) as [number, number, number];
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
}

/** Next calendar month key: `2023-12` → `2024-01`. */
export function addMonths(monthKey: string, months: number): string {
  const [year, month] = monthKey.split("-").map(Number) as [number, number];
  const date = new Date(Date.UTC(year, month - 1 + months, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}
