import { addDays, addMonths, daysBetween } from "@/lib/time-zone";
import type { TimeGranularity } from "@/types/dashboard";
import type { Transaction } from "../transactions/transaction";

/** How transactions are grouped along the time axis of the charts. */
export interface TimeBucketStrategy {
  readonly granularity: TimeGranularity;
  keyOf(transaction: Transaction): string;
  /** Every bucket key between two days (inclusive), so empty periods show as zero. */
  range(fromDay: string, toDay: string): string[];
}

const MAX_BUCKETS = 400;

export const dayBucketStrategy: TimeBucketStrategy = {
  granularity: "day",
  keyOf: (transaction) => transaction.dayKey,
  range(fromDay, toDay) {
    const keys: string[] = [];
    for (let day = fromDay; day <= toDay && keys.length < MAX_BUCKETS; day = addDays(day, 1)) {
      keys.push(day);
    }
    return keys;
  },
};

export const monthBucketStrategy: TimeBucketStrategy = {
  granularity: "month",
  keyOf: (transaction) => transaction.monthKey,
  range(fromDay, toDay) {
    const keys: string[] = [];
    const lastMonth = toDay.slice(0, 7);
    for (
      let month = fromDay.slice(0, 7);
      month <= lastMonth && keys.length < MAX_BUCKETS;
      month = addMonths(month, 1)
    ) {
      keys.push(month);
    }
    return keys;
  },
};

/** Up to roughly two months, days read better; beyond that, months. */
export const DAILY_BUCKET_MAX_DAYS = 62;

export function chooseBucketStrategy(fromDay: string, toDay: string): TimeBucketStrategy {
  return daysBetween(fromDay, toDay) < DAILY_BUCKET_MAX_DAYS
    ? dayBucketStrategy
    : monthBucketStrategy;
}
