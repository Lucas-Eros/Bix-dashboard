"use client";

import { useId } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { formatCompactCurrency } from "@/lib/format-currency";
import type { TrendSeriesDTO } from "@/types/dashboard";
import {
  AXIS_TICK,
  CHART_CHROME,
  createAxisMoneyFormatter,
  createBucketFormatter,
  createMoneyFormatter,
  TREND_COLORS,
} from "./chart-format";
import { ChartFrame } from "./chart-frame";
import { ChartTooltip } from "./chart-tooltip";

const HEIGHT = 280;

const COLOR_BY_KEY = {
  incomeCents: TREND_COLORS.income,
  expensesCents: TREND_COLORS.expenses,
  balanceCents: TREND_COLORS.balance,
};

type TrendChartProps = {
  data: TrendSeriesDTO;
  currency: string;
  locale: Locale;
  labels: Pick<Dictionary["charts"], "income" | "expenses" | "balance">;
};

/**
 * Income and expenses per period as thin lines, and the running balance as a stepped line over
 * a striped area, with its latest value pinned in a pill (the reference's retention chart).
 */
export default function TrendChart({ data, currency, locale, labels }: TrendChartProps) {
  const patternId = `balance-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const formatBucket = createBucketFormatter(data.granularity, locale);
  const formatAxis = createAxisMoneyFormatter(currency, locale);
  const formatMoney = createMoneyFormatter(currency, locale);
  const last = data.points.at(-1);
  const activeDot = { r: 4, stroke: CHART_CHROME.ring, strokeWidth: 2 };

  return (
    <ChartFrame height={HEIGHT}>
      {(width) => (
        <ComposedChart
          width={width}
          height={HEIGHT}
          data={data.points}
          margin={{ top: 36, right: 16, bottom: 0, left: 0 }}
        >
          <defs>
            <pattern id={patternId} width="5" height="5" patternUnits="userSpaceOnUse">
              <line
                x1="1"
                y1="0"
                x2="1"
                y2="5"
                stroke={TREND_COLORS.balance}
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART_CHROME.grid} />
          <XAxis
            dataKey="bucket"
            tickFormatter={formatBucket}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={formatAxis}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            width={76}
          />
          <Tooltip
            cursor={{ stroke: CHART_CHROME.cursorLine, strokeWidth: 1 }}
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active}
                payload={payload}
                label={label}
                formatLabel={formatBucket}
                formatValue={formatMoney}
                colorByKey={COLOR_BY_KEY}
              />
            )}
          />
          <Area
            type="stepAfter"
            dataKey="balanceCents"
            name={labels.balance}
            stroke={TREND_COLORS.balance}
            strokeWidth={2}
            fill={`url(#${patternId})`}
            fillOpacity={1}
            activeDot={activeDot}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="incomeCents"
            name={labels.income}
            stroke={TREND_COLORS.income}
            strokeWidth={2}
            dot={false}
            activeDot={activeDot}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="expensesCents"
            name={labels.expenses}
            stroke={TREND_COLORS.expenses}
            strokeWidth={2}
            dot={false}
            activeDot={activeDot}
            isAnimationActive={false}
          />
          {last ? (
            <ReferenceDot
              x={last.bucket}
              y={last.balanceCents}
              r={4}
              fill={TREND_COLORS.balance}
              stroke={CHART_CHROME.ring}
              strokeWidth={2}
              label={(props: { viewBox?: { x?: number; y?: number } }) => (
                <ValuePill
                  x={props.viewBox?.x ?? 0}
                  y={props.viewBox?.y ?? 0}
                  text={formatCompactCurrency(last.balanceCents, currency, locale)}
                />
              )}
            />
          ) : null}
        </ComposedChart>
      )}
    </ChartFrame>
  );
}

/** Light pill above a point, right-aligned to it so it never leaves the plot. */
function ValuePill({ x, y, text }: { x: number; y: number; text: string }) {
  const width = Math.round(text.length * 6.6 + 20);
  const height = 22;
  const right = x + 10;

  return (
    <g pointerEvents="none">
      <rect
        x={right - width}
        y={y - height - 10}
        width={width}
        height={height}
        rx={height / 2}
        fill={CHART_CHROME.pill}
        stroke={CHART_CHROME.pillBorder}
        filter="drop-shadow(0 2px 4px rgb(0 0 0 / 0.08))"
      />
      <text
        x={right - width / 2}
        y={y - height / 2 - 10}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11.5}
        fontWeight={600}
        fill={CHART_CHROME.pillText}
      >
        {text}
      </text>
    </g>
  );
}
