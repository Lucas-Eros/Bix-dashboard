"use client";

import { useRef } from "react";
import { useDismiss } from "@/hooks/use-dismiss";
import { formatMessage } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import { isSameRange, rangePresets, type DayRange, type RangePresetId } from "@/lib/date-range";
import { formatDayKeyWithYear, formatDayRange } from "@/lib/format-date";
import {
  Caption,
  Chevron,
  Field,
  Fields,
  Main,
  Note,
  Panel,
  Picker,
  Preset,
  Presets,
  Side,
  Text,
  Trigger,
  TriggerIcon,
  Value,
} from "./date-range-picker.styles";
import { RangeCalendar } from "./range-calendar";

type DateRangePickerLabels = Record<
  | RangePresetId
  | "period"
  | "from"
  | "to"
  | "since"
  | "until"
  | "presets"
  | "presetsNote"
  | "previousMonth"
  | "nextMonth"
  | "pickStart"
  | "pickEnd",
  string
>;

type DateRangePickerProps = {
  /** Form field names of the two ends, submitted as plain date inputs. */
  names: { from: string; to: string };
  value: DayRange;
  /** First and last day with data: the limits of the calendar and the base of the shortcuts. */
  bounds: { firstDay: string | null; lastDay: string | null };
  onChange: (range: DayRange) => void;
  /** Controlled, so the filters can keep a single menu open at a time. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  labels: DateRangePickerLabels;
};

function describeRange(range: DayRange, locale: Locale, labels: DateRangePickerLabels): string {
  const { from, to } = range;
  if (from && to) return formatDayRange(from, to, locale);
  if (from) return formatMessage(labels.since, { date: formatDayKeyWithYear(from, locale) });
  if (to) return formatMessage(labels.until, { date: formatDayKeyWithYear(to, locale) });
  return labels.allTime;
}

function withEnd(range: DayRange, end: "from" | "to", value: string): DayRange {
  const next = { ...range };
  if (value) next[end] = value;
  else delete next[end];
  return next;
}

/**
 * The period as a pill ("Period · Nov 1 – 30, 2023") that opens shortcuts, two date fields and
 * a calendar. A <details> like the other filters, so it opens without JavaScript; with it, it
 * also closes on Escape, on a click outside, and once a range is chosen.
 */
export function DateRangePicker({
  names,
  value,
  bounds,
  onChange,
  open,
  onOpenChange,
  locale,
  labels,
}: DateRangePickerProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const min = bounds.firstDay ?? undefined;
  const max = bounds.lastDay ?? undefined;

  useDismiss(detailsRef, open, () => onOpenChange(false));

  function choose(range: DayRange) {
    onChange(range);
    onOpenChange(false);
  }

  return (
    <Picker
      ref={detailsRef}
      open={open}
      onToggle={(event) => {
        if (event.currentTarget.open !== open) onOpenChange(event.currentTarget.open);
      }}
      data-active={Boolean(value.from || value.to)}
    >
      <Trigger>
        <TriggerIcon />
        <Text>
          <Caption>{labels.period}</Caption>
          <Value>{describeRange(value, locale, labels)}</Value>
        </Text>
        <Chevron />
      </Trigger>

      <Panel>
        <Side>
          <Presets aria-label={labels.presets}>
            {rangePresets(bounds.firstDay, bounds.lastDay).map((preset) => (
              <li key={preset.id}>
                <Preset
                  type="button"
                  aria-pressed={isSameRange(preset.range, value)}
                  onClick={() => choose(preset.range)}
                >
                  {labels[preset.id]}
                </Preset>
              </li>
            ))}
          </Presets>
          {bounds.lastDay ? (
            <Note>
              {formatMessage(labels.presetsNote, {
                date: formatDayKeyWithYear(bounds.lastDay, locale),
              })}
            </Note>
          ) : null}
        </Side>

        <Main>
          <Fields>
            <Field>
              <span>{labels.from}</span>
              <input
                type="date"
                name={names.from}
                value={value.from ?? ""}
                min={min}
                max={value.to ?? max}
                onChange={(event) => onChange(withEnd(value, "from", event.target.value))}
              />
            </Field>
            <Field>
              <span>{labels.to}</span>
              <input
                type="date"
                name={names.to}
                value={value.to ?? ""}
                min={value.from ?? min}
                max={max}
                onChange={(event) => onChange(withEnd(value, "to", event.target.value))}
              />
            </Field>
          </Fields>
          {/* Mounted on open, so each opening starts on the current range with nothing half-picked. */}
          {open && bounds.lastDay ? (
            <RangeCalendar
              value={value}
              min={min}
              max={max}
              initialDay={bounds.lastDay}
              locale={locale}
              labels={labels}
              onSelect={choose}
            />
          ) : null}
        </Main>
      </Panel>
    </Picker>
  );
}
