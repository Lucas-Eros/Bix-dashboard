"use client";

import { useState } from "react";
import type { DayRange } from "@/lib/date-range";
import {
  EMPTY_FILTERS,
  type DashboardFilters,
  type FilterDimension,
} from "@/services/filters/dashboard-filters";
import { serializeFilters } from "@/services/filters/filter-query";

/** Canonical form of a set of filters: equal filters give the same key, whatever the order. */
function filtersKey(filters: DashboardFilters): string {
  return serializeFilters(filters).toString();
}

/**
 * Local draft of the filter form. Edits only change the draft; the dashboard changes when the
 * form is submitted with the Apply button. The draft follows the applied filters whenever they
 * change (after the Server Action redirects).
 */
export function useFiltersForm(applied: DashboardFilters) {
  const [draft, setDraft] = useState(applied);
  const [appliedKey, setAppliedKey] = useState(() => filtersKey(applied));

  const nextKey = filtersKey(applied);
  if (nextKey !== appliedKey) {
    setAppliedKey(nextKey);
    setDraft(applied);
  }

  function setDimension(dimension: FilterDimension, values: string[]) {
    setDraft((current) => ({ ...current, [dimension]: values }));
  }

  function setRange(range: DayRange) {
    setDraft((current) => {
      const next = { ...current };
      delete next.from;
      delete next.to;
      if (range.from) next.from = range.from;
      if (range.to) next.to = range.to;
      return next;
    });
  }

  function reset() {
    setDraft(EMPTY_FILTERS);
  }

  /** The draft differs from what the dashboard shows. */
  const dirty = filtersKey(draft) !== nextKey;

  return { draft, dirty, setDimension, setRange, reset };
}
