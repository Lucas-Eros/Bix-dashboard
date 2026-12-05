import { startOfDay } from "@/lib/time-zone";
import { buildTransaction } from "@/test/transaction-factory";
import { EMPTY_FILTERS, FILTER_DIMENSIONS } from "./dashboard-filters";
import {
  applyFilters,
  DEFAULT_FILTER_CRITERIA,
  periodCriterion,
  type FilterCriterion,
} from "./filter-criteria";

const hotelTX = buildTransaction({
  day: "2023-01-10",
  account: "Hyatt",
  industry: "Hotels",
  state: "TX",
});
const hotelNV = buildTransaction({
  day: "2023-02-10",
  account: "Wynn",
  industry: "Hotels",
  state: "NV",
});
const airlineNY = buildTransaction({
  day: "2023-03-10",
  account: "JetBlue",
  industry: "Airlines",
  state: "NY",
});
const all = [hotelTX, hotelNV, airlineNY];

describe("applyFilters", () => {
  it("returns everything without active filters", () => {
    expect(applyFilters(all, EMPTY_FILTERS)).toEqual(all);
  });

  it("filters by each dimension", () => {
    expect(applyFilters(all, { ...EMPTY_FILTERS, accounts: ["Wynn"] })).toEqual([hotelNV]);
    expect(applyFilters(all, { ...EMPTY_FILTERS, industries: ["Hotels"] })).toEqual([
      hotelTX,
      hotelNV,
    ]);
    expect(applyFilters(all, { ...EMPTY_FILTERS, states: ["NY", "TX"] })).toEqual([
      hotelTX,
      airlineNY,
    ]);
  });

  it("combines criteria with AND", () => {
    expect(applyFilters(all, { ...EMPTY_FILTERS, industries: ["Hotels"], states: ["NV"] })).toEqual(
      [hotelNV],
    );
  });

  it("includes both ends of the period, whole days in São Paulo time", () => {
    const filters = { ...EMPTY_FILTERS, from: "2023-01-10", to: "2023-02-10" };
    expect(applyFilters(all, filters)).toEqual([hotelTX, hotelNV]);

    const firstInstant = buildTransaction({ occurredAt: startOfDay("2023-03-10") });
    const lastInstant = buildTransaction({ occurredAt: startOfDay("2023-03-11") - 1 });
    const nextDay = buildTransaction({ occurredAt: startOfDay("2023-03-11") });
    expect(
      applyFilters([firstInstant, lastInstant, nextDay], {
        ...EMPTY_FILTERS,
        from: "2023-03-10",
        to: "2023-03-10",
      }),
    ).toEqual([firstInstant, lastInstant]);
  });

  it("supports open-ended periods", () => {
    expect(applyFilters(all, { ...EMPTY_FILTERS, from: "2023-02-01" })).toEqual([
      hotelNV,
      airlineNY,
    ]);
    expect(applyFilters(all, { ...EMPTY_FILTERS, to: "2023-02-01" })).toEqual([hotelTX]);
  });

  it("accepts new criteria without changes to the filter engine", () => {
    const depositsOnly: FilterCriterion = {
      id: "period",
      createPredicate: () => (transaction) => transaction.type === "deposit",
    };
    const withdrawal = buildTransaction({ type: "withdraw" });
    expect(
      applyFilters([...all, withdrawal], EMPTY_FILTERS, [periodCriterion, depositsOnly]),
    ).toEqual(all);
  });
});

describe("DEFAULT_FILTER_CRITERIA", () => {
  it("filters the period and every dimension", () => {
    expect(DEFAULT_FILTER_CRITERIA.map((criterion) => criterion.id)).toEqual([
      "period",
      ...FILTER_DIMENSIONS,
    ]);
  });
});

describe("EMPTY_FILTERS", () => {
  it("is frozen down to its lists, since every caller shares it", () => {
    expect(Object.isFrozen(EMPTY_FILTERS)).toBe(true);
    for (const dimension of FILTER_DIMENSIONS) {
      expect(EMPTY_FILTERS[dimension]).toEqual([]);
      expect(Object.isFrozen(EMPTY_FILTERS[dimension])).toBe(true);
    }
  });
});
