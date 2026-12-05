"use client";

import { useId, useRef, useState } from "react";
import { useDismiss } from "@/hooks/use-dismiss";
import type { PluralMessage } from "@/i18n/dictionary";
import { formatPlural } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import {
  Chevron,
  Count,
  Disclosure,
  Empty,
  Label,
  Option,
  Options,
  Panel,
  Search,
  Summary,
  Trigger,
} from "./multi-select.styles";

export type MultiSelectOption = {
  value: string;
  count: number;
};

type MultiSelectProps = {
  /** Form field name; one value is submitted per checked option. */
  name: string;
  label: string;
  options: MultiSelectOption[];
  selected: readonly string[];
  onChange: (values: string[]) => void;
  /** Controlled, so the filters can keep a single menu open at a time. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  labels: {
    allOptions: string;
    selected: PluralMessage;
    search: string;
    noOptions: string;
  };
};

/**
 * Checkbox list in a disclosure. Works as a plain form field, so it submits without JS too;
 * with it, the list also closes on Escape and on a click outside.
 */
export function MultiSelect({
  name,
  label,
  options,
  selected,
  onChange,
  open,
  onOpenChange,
  locale,
  labels,
}: MultiSelectProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [query, setQuery] = useState("");
  const searchId = useId();
  const selectedSet = new Set(selected);
  const normalizedQuery = query.trim().toLocaleLowerCase(locale);
  const visible = normalizedQuery
    ? options.filter((option) => option.value.toLocaleLowerCase(locale).includes(normalizedQuery))
    : options;

  const summary =
    selected.length === 0
      ? labels.allOptions
      : formatPlural(locale, labels.selected, selected.length);

  useDismiss(detailsRef, open, () => onOpenChange(false));

  function toggle(value: string, checked: boolean) {
    const next = checked
      ? [...selected, value].sort((a, b) => a.localeCompare(b))
      : selected.filter((item) => item !== value);
    onChange(next);
  }

  return (
    <Disclosure
      ref={detailsRef}
      open={open}
      onToggle={(event) => {
        if (event.currentTarget.open !== open) onOpenChange(event.currentTarget.open);
      }}
      data-active={selected.length > 0}
    >
      <Trigger>
        <Label>{label}</Label>
        <Summary>{summary}</Summary>
        <Chevron />
      </Trigger>
      <Panel>
        <label htmlFor={searchId} className="visually-hidden">
          {labels.search}
        </label>
        <Search
          id={searchId}
          type="search"
          placeholder={labels.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {visible.length === 0 ? (
          <Empty>{labels.noOptions}</Empty>
        ) : (
          <Options aria-label={label}>
            {visible.map((option) => (
              <li key={option.value}>
                <Option>
                  <input
                    type="checkbox"
                    name={name}
                    value={option.value}
                    checked={selectedSet.has(option.value)}
                    onChange={(event) => toggle(option.value, event.target.checked)}
                  />
                  <span>{option.value}</span>
                  <Count>{option.count.toLocaleString(locale)}</Count>
                </Option>
              </li>
            ))}
          </Options>
        )}
      </Panel>
      {/* Keep selections that are hidden by the search box in the submitted form. */}
      {selected
        .filter((value) => !visible.some((option) => option.value === value))
        .map((value) => (
          <input key={value} type="hidden" name={name} value={value} />
        ))}
    </Disclosure>
  );
}
