import type { Locale } from "@/i18n/locales";
import { formatCompactCurrency, formatCurrency } from "@/lib/format-currency";
import { formatDayKey, formatMonthKey } from "@/lib/format-date";
import { theme } from "@/styles/theme";
import type { TimeGranularity } from "@/types/dashboard";

/*
 * Chart colors come from the design tokens (`theme`): each one is a CSS custom property with
 * its value as the fallback. SVG presentation attributes and inline styles both accept var().
 */

/**
 * Categorical palette for chart series, in a fixed order. The order was checked with a
 * color-vision-deficiency validator against the card surface (adjacent pairs ΔE ≥ 12), so keep
 * it as is. Seven named slots at most: the rest of the series fold into "others".
 */
export const CHART_COLORS = [
  theme.chart.series1,
  theme.chart.series2,
  theme.chart.series3,
  theme.chart.series4,
  theme.chart.series5,
  theme.chart.series6,
  theme.chart.series7,
] as const;

/** Neutral for the folded "others" series. */
export const OTHERS_COLOR = theme.chart.others;

/** Income, expenses and balance keep the same colors everywhere (validated as a set too). */
export const TREND_COLORS = {
  income: theme.colors.income,
  expenses: theme.colors.expense,
  balance: theme.colors.balance,
} as const;

/** Recessive chart chrome: hairline grid, soft tick labels, rings, cursors and the value pill. */
export const CHART_CHROME = {
  grid: theme.chart.grid,
  tick: theme.chart.tick,
  surface: theme.chart.surface,
  stripe: theme.chart.stripe,
  ring: theme.colors.background,
  cursor: theme.chart.cursor,
  cursorLine: theme.chart.cursorLine,
  pill: theme.colors.background,
  pillBorder: theme.colors.hairline,
  pillText: theme.colors.foreground,
} as const;

export const AXIS_TICK = { fill: CHART_CHROME.tick, fontSize: 12 } as const;

export function createBucketFormatter(granularity: TimeGranularity, locale: Locale) {
  return (bucket: string) =>
    granularity === "day" ? formatDayKey(bucket, locale) : formatMonthKey(bucket, locale);
}

export function createAxisMoneyFormatter(currency: string, locale: Locale) {
  return (amountCents: number) => formatCompactCurrency(amountCents, currency, locale);
}

export function createMoneyFormatter(currency: string, locale: Locale) {
  return (amountCents: number) => formatCurrency(amountCents, currency, locale);
}
