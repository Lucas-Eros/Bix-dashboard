"use client";

import { useId, useState, type MouseEvent } from "react";
import { useFormStatus } from "react-dom";
import { applyFilters, clearFilters } from "@/actions/filter-actions";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { MultiSelect } from "@/components/ui/multi-select";
import { FormPendingReporter } from "@/components/ui/pending-region";
import { useFiltersForm } from "@/hooks/use-filters-form";
import type { Dictionary } from "@/i18n/dictionary";
import { formatPlural } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import type { DashboardView } from "@/lib/dashboard-views";
import {
  FILTER_DIMENSIONS,
  hasActiveFilters,
  type DashboardFilters,
  type FilterDimension,
} from "@/services/filters/dashboard-filters";
import type { FacetOptions } from "@/services/filters/facet-options";
import { FILTER_QUERY_KEYS } from "@/services/filters/filter-query";
import type { DatasetBoundsDTO } from "@/types/dashboard";
import {
  ApplyButton as ApplyButtonRoot,
  ApplyLabel,
  Badge,
  Bar,
  ClearButton as ClearButtonRoot,
  DirtyDot,
  FiltersForm,
  Panel,
  Toggle,
  ToggleChevron,
  ToggleIcon,
} from "./filters-bar.styles";

type FiltersBarProps = {
  locale: Locale;
  /** The view the form lives in; the action reloads that same view with the new filters. */
  view: DashboardView;
  labels: Dictionary["filters"];
  filters: DashboardFilters;
  facets: FacetOptions;
  bounds: DatasetBoundsDTO;
};

/** The dropdowns of the form; at most one is open. */
type Menu = "period" | FilterDimension;

const DATE_FIELD_NAMES = { from: FILTER_QUERY_KEYS.from, to: FILTER_QUERY_KEYS.to };

/**
 * Global filters: the period and the Filters button in one row, and the accounts, industries
 * and states behind that button. Edits stay in a draft until Apply submits the form to a Server
 * Action, which updates the URL. The hidden selects stay in the form, so they still count while
 * folded away.
 */
export function FiltersBar({ locale, view, labels, filters, facets, bounds }: FiltersBarProps) {
  const { draft, dirty, setDimension, setRange, reset } = useFiltersForm(filters);
  const [showFilters, setShowFilters] = useState(false);
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const panelId = useId();
  const activeCount = FILTER_DIMENSIONS.reduce(
    (total, dimension) => total + draft[dimension].length,
    0,
  );
  const dimensionLabels: Record<FilterDimension, string> = {
    accounts: labels.accounts,
    industries: labels.industries,
    states: labels.states,
  };

  function menu(name: Menu) {
    return {
      open: openMenu === name,
      onOpenChange: (open: boolean) =>
        setOpenMenu((current) => (open ? name : current === name ? null : current)),
    };
  }

  return (
    // noValidate: the date fields' min and max only guide the pickers. The server swaps reversed
    // bounds and keeps a period outside the data, so the browser must not refuse what the URL
    // accepts, least of all from fields hidden in a closed popover, where it can't say why.
    <FiltersForm action={applyFilters} aria-label={labels.title} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="view" value={view} />
      <FormPendingReporter />

      <Bar>
        <DateRangePicker
          names={DATE_FIELD_NAMES}
          value={{ from: draft.from, to: draft.to }}
          bounds={bounds}
          onChange={setRange}
          {...menu("period")}
          locale={locale}
          labels={labels}
        />

        <Toggle
          type="button"
          aria-expanded={showFilters}
          aria-controls={panelId}
          onClick={() => {
            setShowFilters((shown) => !shown);
            setOpenMenu(null);
          }}
        >
          <ToggleIcon />
          <span>{labels.title}</span>
          {activeCount > 0 ? (
            <Badge>
              <span aria-hidden="true">{activeCount}</span>
              <span className="visually-hidden">
                {formatPlural(locale, labels.activeFilters, activeCount)}
              </span>
            </Badge>
          ) : null}
          <ToggleChevron />
        </Toggle>

        <ApplyButton labels={labels} dirty={dirty} />
      </Bar>

      <Panel id={panelId} hidden={!showFilters}>
        {FILTER_DIMENSIONS.map((dimension) => (
          <MultiSelect
            key={dimension}
            name={FILTER_QUERY_KEYS[dimension]}
            label={dimensionLabels[dimension]}
            options={facets[dimension]}
            selected={draft[dimension]}
            onChange={(values) => setDimension(dimension, values)}
            {...menu(dimension)}
            locale={locale}
            labels={labels}
          />
        ))}
        <ClearButton
          labels={labels}
          disabled={!hasActiveFilters(filters) && !hasActiveFilters(draft)}
          onClear={(event) => {
            reset();
            setOpenMenu(null);
            // Nothing is applied: emptying the draft is all there is to do.
            if (!hasActiveFilters(filters)) event.preventDefault();
          }}
        />
      </Panel>
    </FiltersForm>
  );
}

function ApplyButton({ labels, dirty }: { labels: Dictionary["filters"]; dirty: boolean }) {
  const { pending } = useFormStatus();
  return (
    <>
      <ApplyButtonRoot type="submit" disabled={pending} data-dirty={dirty && !pending}>
        <ApplyLabel>
          <span data-shown={!pending} aria-hidden={pending || undefined}>
            {labels.apply}
          </span>
          <span data-shown={pending} aria-hidden={!pending || undefined}>
            {labels.applying}
          </span>
        </ApplyLabel>
        {dirty && !pending ? (
          <DirtyDot>
            <span className="visually-hidden">{labels.unapplied}</span>
          </DirtyDot>
        ) : null}
      </ApplyButtonRoot>
      <span role="status" aria-live="polite" className="visually-hidden">
        {pending ? labels.applying : ""}
      </span>
    </>
  );
}

function ClearButton({
  labels,
  disabled,
  onClear,
}: {
  labels: Dictionary["filters"];
  /** No filter applied and none in the draft: there is nothing to clear. */
  disabled: boolean;
  onClear: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const { pending } = useFormStatus();
  return (
    <ClearButtonRoot
      type="submit"
      formAction={clearFilters}
      disabled={disabled || pending}
      onClick={onClear}
    >
      {labels.clear}
    </ClearButtonRoot>
  );
}
