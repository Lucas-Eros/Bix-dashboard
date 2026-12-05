import { HttpError, type HttpClient } from "@/lib/http-client";
import { createApiTransactionRepository } from "./api-transaction-repository";
import type { Clock } from "./clock";
import { DatasetLoadError } from "./transaction-dataset";

const record = {
  date: 1682698259192,
  amount: "5565",
  transaction_type: "deposit",
  currency: "brl",
  account: "Baker Hughes",
  industry: "Oil and Gas Equipment",
  state: "TX",
};

function fakeClient(...responses: (unknown | Error)[]): HttpClient & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    async getJson(path) {
      calls.push(path);
      const next = responses.length > 1 ? responses.shift() : responses[0];
      if (next instanceof Error) throw next;
      return next;
    },
  };
}

function mutableClock(start = 0): Clock & { advance(ms: number): void } {
  let current = start;
  return { now: () => current, advance: (ms) => (current += ms) };
}

describe("createApiTransactionRepository", () => {
  it("loads /transactions through the HTTP utility, validates and maps the records", async () => {
    const client = fakeClient([record, { ...record, transaction_type: "withdraw", amount: "100" }]);
    const transactions = await createApiTransactionRepository({ client }).findAll();

    expect(client.calls).toEqual(["/transactions"]);
    expect(transactions).toHaveLength(2);
    expect(transactions[0]).toMatchObject({ id: 0, amountCents: 5565, type: "deposit" });
    expect(transactions[1]).toMatchObject({ id: 1, amountCents: 100, type: "withdraw" });
  });

  it("fails with a descriptive error for invalid records", async () => {
    const repository = createApiTransactionRepository({
      client: fakeClient([record, { ...record, amount: "12.50" }]),
    });
    await expect(repository.findAll()).rejects.toThrow(DatasetLoadError);
    await expect(repository.findAll()).rejects.toThrow(/1\.amount/);
  });

  it("wraps HTTP failures and tries again on the next call", async () => {
    const client = fakeClient(new HttpError("down", "/transactions", 503), [record]);
    const repository = createApiTransactionRepository({ client });

    const error = await repository.findAll().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(DatasetLoadError);
    expect((error as Error).cause).toBeInstanceOf(HttpError);

    await expect(repository.findAll()).resolves.toHaveLength(1);
  });

  it("shares one load between concurrent calls and reuses it until the TTL expires", async () => {
    const clock = mutableClock();
    const client = fakeClient([record]);
    const repository = createApiTransactionRepository({ client, ttlMs: 1000, clock });

    const [first, second] = await Promise.all([repository.findAll(), repository.findAll()]);
    expect(first).toBe(second);
    clock.advance(999);
    expect(await repository.findAll()).toBe(first);
    expect(client.calls).toHaveLength(1);

    clock.advance(1);
    expect(await repository.findAll()).not.toBe(first);
    expect(client.calls).toHaveLength(2);
  });
});
