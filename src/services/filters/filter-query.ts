import { FILTER_DIMENSIONS, type DashboardFilters } from "./dashboard-filters";

/*
 * Writing side of the filters' query string: keys and the canonical form. Client components
 * import it, so it stays free of the validation library; reading untrusted input lives in
 * `search-params-codec.ts`, on the server only.
 */

/** URL keys. Lists use one repeated key per value: `?state=TX&state=NY`. */
export const FILTER_QUERY_KEYS = {
  from: "from",
  to: "to",
  accounts: "account",
  industries: "industry",
  states: "state",
} as const satisfies Record<keyof DashboardFilters, string>;

export const PAGE_QUERY_KEY = "page";

/** Canonical query string for filters: stable key order and sorted values. */
export function serializeFilters(filters: DashboardFilters, page?: number): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.from) params.set(FILTER_QUERY_KEYS.from, filters.from);
  if (filters.to) params.set(FILTER_QUERY_KEYS.to, filters.to);
  for (const dimension of FILTER_DIMENSIONS) {
    for (const value of [...filters[dimension]].sort()) {
      params.append(FILTER_QUERY_KEYS[dimension], value);
    }
  }
  if (page && page > 1) params.set(PAGE_QUERY_KEY, String(page));
  return params;
}
