import type { StackedSeriesDTO } from "@/types/dashboard";
import { CHART_COLORS, OTHERS_COLOR } from "./chart-format";

export const OTHERS_KEY = "others";

export type FoldedSeries = {
  key: string;
  label: string;
  /** Sum of the series over every bucket, in cents. */
  totalCents: number;
  color: string;
};

export type FoldedStackedSeries = Pick<StackedSeriesDTO, "granularity" | "points"> & {
  series: FoldedSeries[];
};

/**
 * Keeps at most one series per palette color. When there are more, the largest ones keep their
 * own color (in their original order) and the rest are summed into an "others" series on top.
 */
export function foldStackedSeries(
  data: StackedSeriesDTO,
  othersLabel: string,
  maxNamed: number = CHART_COLORS.length,
): FoldedStackedSeries {
  const totals = new Map(
    data.series.map(({ key }) => [
      key,
      data.points.reduce((sum, point) => sum + Number(point[key] ?? 0), 0),
    ]),
  );
  const totalOf = (key: string) => totals.get(key) ?? 0;

  const named =
    data.series.length <= maxNamed
      ? data.series
      : [...data.series]
          .sort((a, b) => totalOf(b.key) - totalOf(a.key))
          .slice(0, maxNamed)
          .sort((a, b) => data.series.indexOf(a) - data.series.indexOf(b));
  const namedKeys = new Set(named.map(({ key }) => key));
  const folded = data.series.filter(({ key }) => !namedKeys.has(key));

  const series: FoldedSeries[] = named.map(({ key, label }, index) => ({
    key,
    label,
    totalCents: totalOf(key),
    color: CHART_COLORS[index] ?? OTHERS_COLOR,
  }));
  if (folded.length === 0) return { granularity: data.granularity, points: data.points, series };

  series.push({
    key: OTHERS_KEY,
    label: othersLabel,
    totalCents: folded.reduce((sum, { key }) => sum + totalOf(key), 0),
    color: OTHERS_COLOR,
  });
  const points = data.points.map((point) => {
    const next: (typeof data.points)[number] = { bucket: point.bucket };
    for (const { key } of named) next[key] = point[key] ?? 0;
    next[OTHERS_KEY] = folded.reduce((sum, { key }) => sum + Number(point[key] ?? 0), 0);
    return next;
  });

  return { granularity: data.granularity, points, series };
}
