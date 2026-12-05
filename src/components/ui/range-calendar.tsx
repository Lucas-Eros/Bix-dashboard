"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n/locales";
import { clampDay, monthOf, monthWeeks, orderedRange, type DayRange } from "@/lib/date-range";
import { formatDayKeyFull, formatMonthTitle, weekdayNames } from "@/lib/format-date";
import { addDays, addMonths } from "@/lib/time-zone";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { Calendar, Day, Grid, Header, Hint, MonthButton, Title } from "./range-calendar.styles";

type RangeCalendarProps = {
  value: DayRange;
  min?: string;
  max?: string;
  /** Day shown first when no range is set, such as the last day with data. */
  initialDay: string;
  locale: Locale;
  labels: { previousMonth: string; nextMonth: string; pickStart: string; pickEnd: string };
  onSelect: (range: Required<DayRange>) => void;
};

type RangeMark = "start" | "end" | "single" | "within";

const KEY_STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

function rangeMark(day: string, range: DayRange): RangeMark | undefined {
  const { from, to } = range;
  if (from && to && from !== to) {
    if (day === from) return "start";
    if (day === to) return "end";
    return day > from && day < to ? "within" : undefined;
  }
  return day === from || day === to ? "single" : undefined;
}

/**
 * One month of days for picking a range: the first click sets the start, the second the end
 * (in either order), with the band previewed under the pointer or keyboard focus. Arrow keys
 * move between days and across months.
 */
export function RangeCalendar({
  value,
  min,
  max,
  initialDay,
  locale,
  labels,
  onSelect,
}: RangeCalendarProps) {
  const openingDay = clampDay(value.to ?? value.from ?? initialDay, min, max);
  const [month, setMonth] = useState(() => monthOf(openingDay));
  const [focusDay, setFocusDay] = useState(openingDay);
  const [anchor, setAnchor] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const focusAfterMove = useRef(false);
  const titleId = useId();

  useEffect(() => {
    if (!focusAfterMove.current) return;
    focusAfterMove.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [focusDay, month]);

  const shown = anchor ? orderedRange(anchor, hovered ?? anchor) : value;
  const isOutOfBounds = (day: string) => Boolean((min && day < min) || (max && day > max));

  function goToMonth(next: string) {
    setMonth(next);
    setFocusDay(clampDay(`${next}-01`, min, max));
  }

  function pick(day: string) {
    setFocusDay(day);
    if (!anchor) {
      setAnchor(day);
      return;
    }
    setAnchor(null);
    setHovered(null);
    onSelect(orderedRange(anchor, day));
  }

  function moveWithKeys(event: KeyboardEvent<HTMLTableElement>) {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = clampDay(addDays(focusDay, step), min, max);
    focusAfterMove.current = true;
    setFocusDay(next);
    if (anchor) setHovered(next);
    if (monthOf(next) !== month) setMonth(monthOf(next));
  }

  return (
    <Calendar>
      <Header>
        <MonthButton
          type="button"
          aria-label={labels.previousMonth}
          disabled={Boolean(min && month <= monthOf(min))}
          onClick={() => goToMonth(addMonths(month, -1))}
        >
          <ChevronLeftIcon />
        </MonthButton>
        <Title id={titleId} aria-live="polite">
          {formatMonthTitle(month, locale)}
        </Title>
        <MonthButton
          type="button"
          aria-label={labels.nextMonth}
          disabled={Boolean(max && month >= monthOf(max))}
          onClick={() => goToMonth(addMonths(month, 1))}
        >
          <ChevronRightIcon />
        </MonthButton>
      </Header>

      <Grid
        ref={gridRef}
        aria-labelledby={titleId}
        data-picking={anchor !== null}
        onKeyDown={moveWithKeys}
        onMouseLeave={() => setHovered(null)}
      >
        <thead>
          <tr>
            {weekdayNames(locale).map((weekday) => (
              <th key={weekday.long} scope="col" abbr={weekday.long}>
                {weekday.narrow}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((week) => (
            <tr key={week.find(Boolean)}>
              {week.map((day, index) => {
                if (!day) return <td key={`empty-${index}`} />;
                const mark = rangeMark(day, shown);
                return (
                  <td key={day} data-range={mark}>
                    <Day
                      type="button"
                      data-day={day}
                      aria-label={formatDayKeyFull(day, locale)}
                      aria-pressed={mark !== undefined}
                      disabled={isOutOfBounds(day)}
                      tabIndex={day === focusDay ? 0 : -1}
                      onClick={() => pick(day)}
                      onMouseEnter={() => anchor && setHovered(day)}
                      onFocus={() => setFocusDay(day)}
                    >
                      {Number(day.slice(8))}
                    </Day>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Grid>

      <Hint aria-live="polite">{anchor ? labels.pickEnd : labels.pickStart}</Hint>
    </Calendar>
  );
}
