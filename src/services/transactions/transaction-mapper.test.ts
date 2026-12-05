import { rawTransactionSchema } from "./raw-transaction-schema";
import { signedAmountCents } from "./transaction";
import { mapRawTransaction } from "./transaction-mapper";

const raw = {
  date: 1682698259192, // 2023-04-28T16:10:59Z → 13:10 in São Paulo
  amount: "5565",
  transaction_type: "deposit" as const,
  currency: "BRL",
  account: "Baker Hughes",
  industry: "Oil and Gas Equipment",
  state: "TX",
};

describe("mapRawTransaction", () => {
  it("converts the source record into the domain shape", () => {
    expect(mapRawTransaction(raw, 7)).toEqual({
      id: 7,
      occurredAt: 1682698259192,
      amountCents: 5565,
      type: "deposit",
      currency: "brl",
      account: "Baker Hughes",
      industry: "Oil and Gas Equipment",
      state: "TX",
      dayKey: "2023-04-28",
      monthKey: "2023-04",
    });
  });

  it("keeps leading zeros and large values exact", () => {
    expect(mapRawTransaction({ ...raw, amount: "0099" }, 0).amountCents).toBe(99);
    expect(mapRawTransaction({ ...raw, amount: "909900" }, 0).amountCents).toBe(909900);
  });
});

describe("rawTransactionSchema", () => {
  it.each([
    { ...raw, amount: "55.65" },
    { ...raw, amount: 5565 },
    { ...raw, transaction_type: "refund" },
    { ...raw, date: "2023-04-28" },
    { ...raw, account: "" },
  ])("rejects %j", (record) => {
    expect(rawTransactionSchema.safeParse(record).success).toBe(false);
  });
});

describe("signedAmountCents", () => {
  it("adds deposits and subtracts withdrawals", () => {
    expect(signedAmountCents({ amountCents: 500, type: "deposit" })).toBe(500);
    expect(signedAmountCents({ amountCents: 500, type: "withdraw" })).toBe(-500);
  });
});
