import { z } from "zod";
import { isDayKey } from "@/lib/time-zone";
import { byDimension, type DashboardFilters, type FilterDimension } from "./dashboard-filters";
import { FILTER_QUERY_KEYS, PAGE_QUERY_KEY } from "./filter-query";

const MAX_VALUES_PER_DIMENSION = 200;
const MAX_PAGE = 100_000;

/*
 * Dates outside these years are refused: they mean nothing for this data, and the day after the
 * last allowed one must still be a four-digit day key for the calendar arithmetic.
 */
const MIN_DAY = "1900-01-01";
const MAX_DAY = "2999-12-31";

const dayKeySchema = z
  .string()
  .refine((value) => isDayKey(value) && value >= MIN_DAY && value <= MAX_DAY);
const filterValueSchema = z.string().trim().min(1).max(120);
const pageSchema = z.coerce.number().int().min(1).max(MAX_PAGE);

export type SearchParamsInput =
  URLSearchParams | Record<string, string | string[] | undefined> | FormData;

function readAll(input: SearchParamsInput, key: string): string[] {
  if (input instanceof URLSearchParams || input instanceof FormData) {
    return input.getAll(key).filter((value): value is string => typeof value === "string");
  }
  const value = input[key];
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function readDay(input: SearchParamsInput, key: string): string | undefined {
  const [first] = readAll(input, key);
  const parsed = dayKeySchema.safeParse(first);
  return parsed.success ? parsed.data : undefined;
}

function readList(input: SearchParamsInput, dimension: FilterDimension): string[] {
  const values = new Set<string>();
  for (const raw of readAll(input, FILTER_QUERY_KEYS[dimension])) {
    const parsed = filterValueSchema.safeParse(raw);
    if (parsed.success) values.add(parsed.data);
    if (values.size >= MAX_VALUES_PER_DIMENSION) break;
  }
  return [...values].sort();
}

/*
 * Reading side of the filters' query string, for the server: URL, form and cookie input is
 * untrusted. The keys and the canonical form live in `filter-query.ts`.
 */

/**
 * Reads filters from untrusted input (URL, form or cookie). Each field is validated on its
 * own, so one bad value never discards the rest; invalid values are simply ignored.
 * Reversed date bounds are swapped.
 */
export function parseFilters(input: SearchParamsInput): DashboardFilters {
  let from = readDay(input, FILTER_QUERY_KEYS.from);
  let to = readDay(input, FILTER_QUERY_KEYS.to);
  if (from && to && from > to) [from, to] = [to, from];

  return {
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...byDimension((dimension) => readList(input, dimension)),
  };
}

export function parsePage(input: SearchParamsInput): number {
  const [first] = readAll(input, PAGE_QUERY_KEY);
  const parsed = pageSchema.safeParse(first);
  return parsed.success ? parsed.data : 1;
}

/** Whether the input carries any filter key (used to decide if saved filters should apply). */
export function hasFilterParams(input: SearchParamsInput): boolean {
  return Object.values(FILTER_QUERY_KEYS).some((key) => readAll(input, key).length > 0);
}
