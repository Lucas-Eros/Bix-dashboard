import type { Transaction } from "../transactions/transaction";

/** Multi-select dimensions, named after the URL plural form, in the order the menus show them. */
export const FILTER_DIMENSIONS = ["accounts", "industries", "states"] as const;

export type FilterDimension = (typeof FILTER_DIMENSIONS)[number];

/** Transaction fields holding text, the only kind a dimension can match. */
type TextField = {
  [Field in keyof Transaction]: Transaction[Field] extends string ? Field : never;
}[keyof Transaction];

/**
 * The transaction field each dimension matches. Criteria, known values, facets and parsing all
 * derive from this table, so a dimension added above without an entry here fails to compile.
 */
export const FILTER_FIELDS = {
  accounts: "account",
  industries: "industry",
  states: "state",
} as const satisfies Record<FilterDimension, TextField>;

/** Builds one value per dimension, in the order of `FILTER_DIMENSIONS`. */
export function byDimension<Value>(
  build: (dimension: FilterDimension) => Value,
): Record<FilterDimension, Value> {
  // Every key comes from FILTER_DIMENSIONS, so the record is complete.
  return Object.fromEntries(
    FILTER_DIMENSIONS.map((dimension) => [dimension, build(dimension)]),
  ) as Record<FilterDimension, Value>;
}

/**
 * Global dashboard filters. A missing date bound means "no limit"; an empty list means
 * "every value". Lists are kept sorted and unique so equal filters serialize identically.
 */
export type DashboardFilters = {
  /** `yyyy-mm-dd`, inclusive, in the app time zone. */
  from?: string;
  /** `yyyy-mm-dd`, inclusive, in the app time zone. */
  to?: string;
} & Record<FilterDimension, readonly string[]>;

const NO_VALUES: readonly string[] = Object.freeze([]);

/** No filter at all. Shared, so it is frozen down to its lists. */
export const EMPTY_FILTERS: Readonly<DashboardFilters> = Object.freeze(
  byDimension(() => NO_VALUES),
);

export function hasActiveFilters(filters: DashboardFilters): boolean {
  return (
    Boolean(filters.from) ||
    Boolean(filters.to) ||
    FILTER_DIMENSIONS.some((dimension) => filters[dimension].length > 0)
  );
}
