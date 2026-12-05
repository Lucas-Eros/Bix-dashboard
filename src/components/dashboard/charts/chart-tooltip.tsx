"use client";

import type { TooltipContentProps } from "recharts";
import {
  Swatch,
  Tooltip,
  TooltipFooter,
  TooltipName,
  TooltipRows,
  TooltipTitle,
  TooltipValue,
} from "./charts.styles";

type ChartTooltipProps = Pick<
  TooltipContentProps<number, string>,
  "active" | "payload" | "label"
> & {
  formatLabel: (label: string) => string;
  formatValue: (value: number) => string;
  /** Swatch color per data key: fills can be patterns, so the entry color is not usable. */
  colorByKey: Record<string, string>;
  /** Optional last row, such as the column total. */
  footer?: (values: number[]) => { label: string; value: string } | null;
};

/** Floating glass pill with the period and one row per series, largest first. */
export function ChartTooltip({
  active,
  payload,
  label,
  formatLabel,
  formatValue,
  colorByKey,
  footer,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const rows = payload
    .map((entry) => ({
      key: String(entry.dataKey ?? entry.name),
      name: String(entry.name ?? ""),
      value: Number(entry.value ?? 0),
    }))
    .sort((a, b) => b.value - a.value);
  const extra = footer?.(rows.map((row) => row.value)) ?? null;

  return (
    <Tooltip>
      <TooltipTitle>{formatLabel(String(label))}</TooltipTitle>
      <TooltipRows>
        {rows.map((row) => (
          <li key={row.key}>
            <Swatch style={{ background: colorByKey[row.key] }} />
            <TooltipName>{row.name}</TooltipName>
            <TooltipValue>{formatValue(row.value)}</TooltipValue>
          </li>
        ))}
      </TooltipRows>
      {extra ? (
        <TooltipFooter>
          <span>{extra.label}</span>
          <TooltipValue>{extra.value}</TooltipValue>
        </TooltipFooter>
      ) : null}
    </Tooltip>
  );
}
