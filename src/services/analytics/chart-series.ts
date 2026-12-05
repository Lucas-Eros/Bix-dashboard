import { weekdayOf } from "@/lib/time-zone";
import type { StackedSeriesDTO, TrendSeriesDTO } from "@/types/dashboard";
import type { Transaction } from "../transactions/transaction";
import type { TimeBucketStrategy } from "./time-bucket";

type SeriesInput = {
  transactions: readonly Transaction[];
  strategy: TimeBucketStrategy;
  fromDay: string;
  toDay: string;
};

/**
 * Stacked bars: total moved (income + expenses) per bucket, one stack segment per industry.
 * Series keys are positional (`s0`, `s1`…) so labels with dots or spaces never break charting.
 */
export function buildVolumeByIndustry({
  transactions,
  strategy,
  fromDay,
  toDay,
}: SeriesInput): StackedSeriesDTO {
  const industries = [...new Set(transactions.map((t) => t.industry))].sort((a, b) =>
    a.localeCompare(b),
  );
  const keyByIndustry = new Map(industries.map((industry, index) => [industry, `s${index}`]));

  const points = strategy.range(fromDay, toDay).map((bucket) => {
    const point: { bucket: string } & Record<string, number | string> = { bucket };
    for (const key of keyByIndustry.values()) point[key] = 0;
    return point;
  });
  const pointByBucket = new Map(points.map((point) => [point.bucket, point]));

  for (const transaction of transactions) {
    const point = pointByBucket.get(strategy.keyOf(transaction));
    const key = keyByIndustry.get(transaction.industry);
    if (!point || !key) continue;
    point[key] = (point[key] as number) + transaction.amountCents;
  }

  return {
    granularity: strategy.granularity,
    series: industries.map((label) => ({ key: keyByIndustry.get(label) ?? "", label })),
    points,
  };
}

const DAYS_PER_WEEK = 7;

/** How many transactions happened on each day of the week (Sunday first), in the app time zone. */
export function buildWeekdayActivity(transactions: readonly Transaction[]): number[] {
  const counts = Array.from({ length: DAYS_PER_WEEK }, () => 0);
  for (const { dayKey } of transactions) {
    const weekday = weekdayOf(dayKey);
    counts[weekday] = (counts[weekday] ?? 0) + 1;
  }
  return counts;
}

/** Lines: income and expenses per bucket, plus the running balance from the start of the period. */
export function buildTrend({
  transactions,
  strategy,
  fromDay,
  toDay,
}: SeriesInput): TrendSeriesDTO {
  const totals = new Map(
    strategy.range(fromDay, toDay).map((bucket) => [bucket, { income: 0, expenses: 0 }]),
  );

  for (const transaction of transactions) {
    const bucket = totals.get(strategy.keyOf(transaction));
    if (!bucket) continue;
    if (transaction.type === "deposit") bucket.income += transaction.amountCents;
    else bucket.expenses += transaction.amountCents;
  }

  let balance = 0;
  const points = [...totals.entries()].map(([bucket, { income, expenses }]) => {
    balance += income - expenses;
    return { bucket, incomeCents: income, expensesCents: expenses, balanceCents: balance };
  });

  return { granularity: strategy.granularity, points };
}
