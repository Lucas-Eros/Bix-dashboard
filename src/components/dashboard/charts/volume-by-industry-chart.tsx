"use client";

import { useId } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { Locale } from "@/i18n/locales";
import {
  AXIS_TICK,
  CHART_CHROME,
  createAxisMoneyFormatter,
  createBucketFormatter,
  createMoneyFormatter,
} from "./chart-format";
import { ChartFrame } from "./chart-frame";
import { ChartTooltip } from "./chart-tooltip";
import type { FoldedStackedSeries } from "./fold-series";

const HEIGHT = 300;

type VolumeByIndustryChartProps = {
  data: FoldedStackedSeries;
  currency: string;
  locale: Locale;
  totalLabel: string;
};

/**
 * Stacked bars: volume per period, one segment per industry. Segments are striped, and the
 * hovered period turns solid, like the highlighted column of the reference.
 */
export default function VolumeByIndustryChart({
  data,
  currency,
  locale,
  totalLabel,
}: VolumeByIndustryChartProps) {
  const patternPrefix = `stripes-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const formatBucket = createBucketFormatter(data.granularity, locale);
  const formatAxis = createAxisMoneyFormatter(currency, locale);
  const formatMoney = createMoneyFormatter(currency, locale);
  const colorByKey = Object.fromEntries(data.series.map((series) => [series.key, series.color]));
  const lastIndex = data.series.length - 1;

  return (
    <ChartFrame height={HEIGHT}>
      {(width) => (
        <BarChart
          width={width}
          height={HEIGHT}
          data={data.points}
          margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
          barCategoryGap="20%"
        >
          <defs>
            {data.series.map((series, index) => (
              <pattern
                key={series.key}
                id={`${patternPrefix}-${index}`}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="6" height="6" fill={series.color} />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="6"
                  stroke={CHART_CHROME.stripe}
                  strokeOpacity="0.45"
                  strokeWidth="2.5"
                />
              </pattern>
            ))}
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
            cursor={{ fill: CHART_CHROME.cursor }}
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active}
                payload={payload}
                label={label}
                formatLabel={formatBucket}
                formatValue={formatMoney}
                colorByKey={colorByKey}
                footer={(values) => ({
                  label: totalLabel,
                  value: formatMoney(values.reduce((sum, value) => sum + value, 0)),
                })}
              />
            )}
          />
          {data.series.map((series, index) => (
            <Bar
              key={series.key}
              dataKey={series.key}
              name={series.label}
              stackId="volume"
              fill={`url(#${patternPrefix}-${index})`}
              activeBar={{ fill: series.color }}
              stroke={CHART_CHROME.surface}
              strokeWidth={1}
              radius={index === lastIndex ? [6, 6, 0, 0] : 0}
              maxBarSize={44}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      )}
    </ChartFrame>
  );
}
