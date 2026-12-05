/**
 * Data handed from the server to the UI. Locale-free on purpose (cents, timestamps, ISO keys),
 * so cached results are shared by every language and only rendering is localized.
 */

export type SummaryMetricId = "income" | "expenses" | "pending" | "balance";

export type SummaryMetricDTO = {
  id: SummaryMetricId;
  amountCents: number;
  count: number;
};

export type DashboardSummaryDTO = {
  currency: string;
  metrics: SummaryMetricDTO[];
};

export type TimeGranularity = "day" | "month";

export type StackedSeriesDTO = {
  granularity: TimeGranularity;
  /** `s0`, `s1`… keys used in `points`, with the label each one represents. */
  series: { key: string; label: string }[];
  points: ({ bucket: string } & Record<string, number | string>)[];
};

export type TrendPointDTO = {
  bucket: string;
  incomeCents: number;
  expensesCents: number;
  balanceCents: number;
};

export type TrendSeriesDTO = {
  granularity: TimeGranularity;
  points: TrendPointDTO[];
};

export type ChartSeriesDTO = {
  currency: string;
  volumeByIndustry: StackedSeriesDTO;
  trend: TrendSeriesDTO;
  /** Transactions per day of the week, Sunday first (always 7 entries). */
  activityByWeekday: number[];
};

export type TransactionStatus = "pending" | "settled";

export type TransactionRowDTO = {
  id: number;
  occurredAt: number;
  account: string;
  industry: string;
  state: string;
  type: "deposit" | "withdraw";
  amountCents: number;
  currency: string;
  status: TransactionStatus;
};

export type TransactionsPageDTO = {
  rows: TransactionRowDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

/** The newest transactions for the filters, plus how many matched in total. */
export type RecentTransactionsDTO = Pick<TransactionsPageDTO, "rows" | "totalItems">;

export type DatasetBoundsDTO = {
  firstDay: string | null;
  lastDay: string | null;
  currency: string;
};
