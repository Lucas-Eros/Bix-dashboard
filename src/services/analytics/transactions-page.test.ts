import { buildTransaction } from "@/test/transaction-factory";
import { futureDatedSettlementPolicy } from "../transactions/settlement-policy";
import { paginateTransactions } from "./transactions-page";

const now = Date.UTC(2023, 5, 1);
const transactions = Array.from({ length: 7 }, (_, index) =>
  buildTransaction({ occurredAt: now - 10_000 + index * 2000, amountCents: index + 1 }),
);

describe("paginateTransactions", () => {
  const base = { transactions, pageSize: 3, policy: futureDatedSettlementPolicy, now };

  it("returns the newest transactions first", () => {
    const result = paginateTransactions({ ...base, page: 1 });
    expect(result.rows.map((row) => row.amountCents)).toEqual([7, 6, 5]);
    expect(result).toMatchObject({ page: 1, totalItems: 7, totalPages: 3, pageSize: 3 });
  });

  it("returns a partial last page and clamps out-of-range pages", () => {
    expect(paginateTransactions({ ...base, page: 3 }).rows).toHaveLength(1);
    expect(paginateTransactions({ ...base, page: 99 }).page).toBe(3);
    expect(paginateTransactions({ ...base, page: -2 }).page).toBe(1);
  });

  it("labels each row with its settlement status", () => {
    const rows = paginateTransactions({ ...base, page: 1 }).rows;
    // occurredAt of the newest ones: now + 2000, now, now - 2000
    expect(rows.map((row) => row.status)).toEqual(["pending", "settled", "settled"]);
  });

  it("handles an empty result", () => {
    expect(paginateTransactions({ ...base, transactions: [], page: 1 })).toMatchObject({
      rows: [],
      page: 1,
      totalItems: 0,
      totalPages: 1,
    });
  });
});
