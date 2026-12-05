import { buildTransaction } from "@/test/transaction-factory";
import { futureDatedSettlementPolicy } from "../transactions/settlement-policy";
import { partitionBySettlement } from "./settlement-partition";
import { computeSummaryMetrics, type SummaryMetric } from "./summary-metrics";

const now = Date.UTC(2023, 5, 1);
const past = now - 1000;
const future = now + 1000;

const transactions = [
  buildTransaction({ occurredAt: past, type: "deposit", amountCents: 5565 }),
  buildTransaction({ occurredAt: past, type: "deposit", amountCents: 1 }),
  buildTransaction({ occurredAt: past, type: "withdraw", amountCents: 1480 }),
  buildTransaction({ occurredAt: future, type: "deposit", amountCents: 700 }),
  buildTransaction({ occurredAt: future, type: "withdraw", amountCents: 200 }),
];

describe("summary metrics", () => {
  const partition = partitionBySettlement(transactions, futureDatedSettlementPolicy, now);

  it("computes the four cards with exact cents", () => {
    expect(computeSummaryMetrics(partition)).toEqual([
      { id: "income", amountCents: 5566, count: 2 },
      { id: "expenses", amountCents: 1480, count: 1 },
      { id: "pending", amountCents: 500, count: 2 },
      { id: "balance", amountCents: 4086, count: 3 },
    ]);
  });

  it("reports zero pending when everything is in the past", () => {
    const allPast = partitionBySettlement(transactions, futureDatedSettlementPolicy, future + 1);
    const pending = computeSummaryMetrics(allPast).find((metric) => metric.id === "pending");
    expect(pending).toEqual({ id: "pending", amountCents: 0, count: 0 });
  });

  it("accepts additional metrics without changing the builder", () => {
    const largest: SummaryMetric = {
      id: "income",
      compute: ({ settled }) => ({
        amountCents: Math.max(...settled.map((t) => t.amountCents)),
        count: 1,
      }),
    };
    expect(computeSummaryMetrics(partition, [largest])).toEqual([
      { id: "income", amountCents: 5565, count: 1 },
    ]);
  });
});
