import { createDemoHttpClient } from "@/lib/http-client";
import { buildTransaction } from "@/test/transaction-factory";
import { EMPTY_FILTERS } from "../filters/dashboard-filters";
import { createApiTransactionRepository } from "../transactions/api-transaction-repository";
import { createInMemoryTransactionRepository } from "../transactions/in-memory-transaction-repository";
import { futureDatedSettlementPolicy } from "../transactions/settlement-policy";
import { createDashboardService } from "./dashboard-service";

const transactions = [
  buildTransaction({
    day: "2023-01-10",
    account: "Hyatt",
    industry: "Hotels",
    state: "IL",
    amountCents: 1000,
  }),
  buildTransaction({
    day: "2023-01-12",
    account: "Wynn",
    industry: "Hotels",
    state: "NV",
    type: "withdraw",
    amountCents: 400,
  }),
  buildTransaction({
    day: "2023-02-01",
    account: "JetBlue",
    industry: "Airlines",
    state: "NY",
    amountCents: 250,
  }),
];

const service = createDashboardService({
  reader: createInMemoryTransactionRepository(transactions),
  settlementPolicy: futureDatedSettlementPolicy,
  pageSize: 2,
  recentLimit: 1,
});
const now = Date.UTC(2024, 0, 1);

describe("dashboard service", () => {
  it("reports dataset bounds and currency", async () => {
    expect(await service.getDatasetBounds()).toEqual({
      firstDay: "2023-01-10",
      lastDay: "2023-02-01",
      currency: "brl",
    });
  });

  it("updates every section consistently for the same filters", async () => {
    const filters = { ...EMPTY_FILTERS, industries: ["Hotels"] };

    const summary = await service.getSummary(filters, now);
    const page = await service.getTransactionsPage(filters, 1, now);
    const recent = await service.getRecentTransactions(filters, now);
    const charts = await service.getChartSeries(filters, now);

    expect(summary.metrics).toEqual([
      { id: "income", amountCents: 1000, count: 1 },
      { id: "expenses", amountCents: 400, count: 1 },
      { id: "pending", amountCents: 0, count: 0 },
      { id: "balance", amountCents: 600, count: 2 },
    ]);
    expect(page.totalItems).toBe(2);
    expect(recent.totalItems).toBe(2);
    expect(recent.rows.map((row) => row.account)).toEqual(["Wynn"]);
    expect(charts.volumeByIndustry.series.map((series) => series.label)).toEqual(["Hotels"]);
    expect(charts.trend.granularity).toBe("day");
    expect(charts.trend.points.at(-1)?.balanceCents).toBe(600);
    expect(charts.activityByWeekday.reduce((total, count) => total + count, 0)).toBe(2);
  });

  it("treats future transactions as pending relative to the given time", async () => {
    const summary = await service.getSummary(EMPTY_FILTERS, Date.UTC(2023, 0, 11));
    expect(summary.metrics.find((metric) => metric.id === "pending")).toEqual({
      id: "pending",
      amountCents: -150,
      count: 2,
    });
  });

  it("lists the newest transactions up to the recent limit, newest first", async () => {
    const recent = await createDashboardService({
      reader: createInMemoryTransactionRepository(transactions),
      settlementPolicy: futureDatedSettlementPolicy,
    }).getRecentTransactions(EMPTY_FILTERS, Date.UTC(2023, 0, 11));

    expect(recent.totalItems).toBe(3);
    expect(recent.rows.map((row) => [row.account, row.status])).toEqual([
      ["JetBlue", "pending"],
      ["Wynn", "pending"],
      ["Hyatt", "settled"],
    ]);
  });

  it("caps the recent list at six transactions by default", async () => {
    const many = Array.from({ length: 9 }, (_, index) =>
      buildTransaction({ day: `2023-03-0${index + 1}`, amountCents: index + 1 }),
    );
    const recent = await createDashboardService({
      reader: createInMemoryTransactionRepository(many),
      settlementPolicy: futureDatedSettlementPolicy,
    }).getRecentTransactions(EMPTY_FILTERS, now);

    expect(recent.totalItems).toBe(9);
    expect(recent.rows.map((row) => row.amountCents)).toEqual([9, 8, 7, 6, 5, 4]);
  });

  it("returns empty charts when nothing matches", async () => {
    const charts = await service.getChartSeries({ ...EMPTY_FILTERS, states: ["XX"] }, now);
    expect(charts.trend.points).toEqual([]);
    expect(charts.volumeByIndustry.series).toEqual([]);
    expect(charts.activityByWeekday).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("returns empty charts when a period is set but nothing in it matches", async () => {
    const charts = await service.getChartSeries(
      { ...EMPTY_FILTERS, from: "2023-01-01", to: "2023-01-31", states: ["XX"] },
      now,
    );
    expect(charts.trend.points).toEqual([]);
    expect(charts.volumeByIndustry.points).toEqual([]);
    expect(charts.volumeByIndustry.series).toEqual([]);
  });

  it("drops selected values that don't exist in the data", async () => {
    expect(
      await service.normalizeFilters({
        ...EMPTY_FILTERS,
        states: ["IL", "ZZ"],
        accounts: ["Nope"],
      }),
    ).toEqual({ ...EMPTY_FILTERS, states: ["IL"] });
  });

  it("drops date bounds that reach past the data, keeping the ones inside it", async () => {
    expect(
      await service.normalizeFilters({ ...EMPTY_FILTERS, from: "1990-01-01", to: "2999-12-31" }),
    ).toEqual(EMPTY_FILTERS);
    expect(
      await service.normalizeFilters({ ...EMPTY_FILTERS, from: "2023-01-11", to: "2023-01-31" }),
    ).toEqual({ ...EMPTY_FILTERS, from: "2023-01-11", to: "2023-01-31" });
  });

  it("keeps a range wholly outside the data, which selects nothing", async () => {
    const outside = { ...EMPTY_FILTERS, from: "2030-01-01", to: "2030-12-31" };
    expect(await service.normalizeFilters(outside)).toEqual(outside);
  });

  it("builds facet options from the full dataset", async () => {
    const options = await service.getFacetOptions({ ...EMPTY_FILTERS, industries: ["Airlines"] });
    expect(options.accounts).toEqual([{ value: "JetBlue", count: 1 }]);
  });
});

describe("dashboard service on the real dataset (demo mode)", () => {
  const real = createDashboardService({
    reader: createApiTransactionRepository({ client: createDemoHttpClient() }),
    settlementPolicy: futureDatedSettlementPolicy,
  });

  it("matches the totals computed independently from the raw file", async () => {
    const summary = await real.getSummary(EMPTY_FILTERS, now);
    const byId = Object.fromEntries(summary.metrics.map((metric) => [metric.id, metric]));

    expect(byId.income?.amountCents).toBe(115233454);
    expect(byId.expenses?.amountCents).toBe(115139718);
    expect(byId.balance?.amountCents).toBe(93736);
    expect(byId.pending?.count).toBe(0);
    expect((byId.income?.count ?? 0) + (byId.expenses?.count ?? 0)).toBe(50000);
  });
});
