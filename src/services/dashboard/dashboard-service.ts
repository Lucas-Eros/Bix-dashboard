import type {
  ChartSeriesDTO,
  DashboardSummaryDTO,
  DatasetBoundsDTO,
  RecentTransactionsDTO,
  TransactionsPageDTO,
} from "@/types/dashboard";
import { buildTrend, buildVolumeByIndustry, buildWeekdayActivity } from "../analytics/chart-series";
import { partitionBySettlement } from "../analytics/settlement-partition";
import {
  computeSummaryMetrics,
  DEFAULT_SUMMARY_METRICS,
  type SummaryMetric,
} from "../analytics/summary-metrics";
import { chooseBucketStrategy } from "../analytics/time-bucket";
import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_RECENT_LIMIT,
  paginateTransactions,
} from "../analytics/transactions-page";
import type { DashboardFilters } from "../filters/dashboard-filters";
import { buildFacetOptions, type FacetOptions } from "../filters/facet-options";
import {
  applyFilters,
  DEFAULT_FILTER_CRITERIA,
  type FilterCriterion,
} from "../filters/filter-criteria";
import {
  collectKnownValues,
  restrictToDataRange,
  restrictToKnownValues,
  type DataDayRange,
} from "../filters/known-values";
import type { SettlementPolicy } from "../transactions/settlement-policy";
import type { Transaction } from "../transactions/transaction";
import type { TransactionReader } from "../transactions/transaction-reader";

export type DashboardServiceDeps = {
  reader: TransactionReader;
  settlementPolicy: SettlementPolicy;
  criteria?: readonly FilterCriterion[];
  metrics?: readonly SummaryMetric[];
  pageSize?: number;
  recentLimit?: number;
};

export interface DashboardService {
  getDatasetBounds(): Promise<DatasetBoundsDTO>;
  normalizeFilters(filters: DashboardFilters): Promise<DashboardFilters>;
  getSummary(filters: DashboardFilters, now: number): Promise<DashboardSummaryDTO>;
  getChartSeries(filters: DashboardFilters, now: number): Promise<ChartSeriesDTO>;
  getTransactionsPage(
    filters: DashboardFilters,
    page: number,
    now: number,
  ): Promise<TransactionsPageDTO>;
  getRecentTransactions(filters: DashboardFilters, now: number): Promise<RecentTransactionsDTO>;
  getFacetOptions(filters: DashboardFilters): Promise<FacetOptions>;
}

const FALLBACK_CURRENCY = "brl";

function dayRange(transactions: readonly Transaction[]): DataDayRange | null {
  let first: string | undefined;
  let last: string | undefined;
  for (const { dayKey } of transactions) {
    if (!first || dayKey < first) first = dayKey;
    if (!last || dayKey > last) last = dayKey;
  }
  return first && last ? { first, last } : null;
}

/**
 * Orchestrates the dashboard use cases: read → filter → aggregate → DTO.
 * It holds the business rules only; caching is layered on top in `dashboard-queries.ts`.
 */
export function createDashboardService({
  reader,
  settlementPolicy,
  criteria = DEFAULT_FILTER_CRITERIA,
  metrics = DEFAULT_SUMMARY_METRICS,
  pageSize = DEFAULT_PAGE_SIZE,
  recentLimit = DEFAULT_RECENT_LIMIT,
}: DashboardServiceDeps): DashboardService {
  function currencyOf(transactions: readonly Transaction[]): string {
    return transactions[0]?.currency ?? FALLBACK_CURRENCY;
  }

  async function filtered(filters: DashboardFilters): Promise<Transaction[]> {
    return applyFilters(await reader.findAll(), filters, criteria);
  }

  return {
    async getDatasetBounds() {
      const all = await reader.findAll();
      const range = dayRange(all);
      return {
        firstDay: range?.first ?? null,
        lastDay: range?.last ?? null,
        currency: currencyOf(all),
      };
    },

    async normalizeFilters(filters) {
      const all = await reader.findAll();
      return restrictToDataRange(
        restrictToKnownValues(filters, collectKnownValues(all)),
        dayRange(all),
      );
    },

    async getSummary(filters, now) {
      const all = await reader.findAll();
      const partition = partitionBySettlement(
        applyFilters(all, filters, criteria),
        settlementPolicy,
        now,
      );
      return { currency: currencyOf(all), metrics: computeSummaryMetrics(partition, metrics) };
    },

    async getChartSeries(filters, now) {
      const all = await reader.findAll();
      const { settled } = partitionBySettlement(
        applyFilters(all, filters, criteria),
        settlementPolicy,
        now,
      );

      const range = dayRange(settled);
      const currency = currencyOf(all);

      // Nothing settled matches: no axis at all, even when the filters name a period, so the
      // cards say "no data" instead of drawing flat lines at zero.
      if (!range) {
        const empty = { granularity: "month" as const, points: [] };
        return {
          currency,
          volumeByIndustry: { ...empty, series: [] },
          trend: empty,
          activityByWeekday: buildWeekdayActivity(settled),
        };
      }

      // Without a date filter, the axis spans the data that matched the other filters.
      const fromDay = filters.from ?? range.first;
      const toDay = filters.to ?? range.last;
      const input = {
        transactions: settled,
        strategy: chooseBucketStrategy(fromDay, toDay),
        fromDay,
        toDay,
      };
      return {
        currency,
        volumeByIndustry: buildVolumeByIndustry(input),
        trend: buildTrend(input),
        activityByWeekday: buildWeekdayActivity(settled),
      };
    },

    async getTransactionsPage(filters, page, now) {
      return paginateTransactions({
        transactions: await filtered(filters),
        page,
        pageSize,
        policy: settlementPolicy,
        now,
      });
    },

    async getRecentTransactions(filters, now) {
      const { rows, totalItems } = paginateTransactions({
        transactions: await filtered(filters),
        page: 1,
        pageSize: recentLimit,
        policy: settlementPolicy,
        now,
      });
      return { rows, totalItems };
    },

    async getFacetOptions(filters) {
      return buildFacetOptions(await reader.findAll(), filters, criteria);
    },
  };
}
