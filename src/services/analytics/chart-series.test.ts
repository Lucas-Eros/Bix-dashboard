import { buildTransaction } from "@/test/transaction-factory";
import { buildTrend, buildVolumeByIndustry, buildWeekdayActivity } from "./chart-series";
import { chooseBucketStrategy, dayBucketStrategy, monthBucketStrategy } from "./time-bucket";

describe("time buckets", () => {
  it("uses days for short periods and months for long ones", () => {
    expect(chooseBucketStrategy("2023-01-01", "2023-02-15").granularity).toBe("day");
    expect(chooseBucketStrategy("2023-01-01", "2023-06-30").granularity).toBe("month");
  });

  it("lists every bucket in the range, including empty ones", () => {
    expect(dayBucketStrategy.range("2023-02-27", "2023-03-02")).toEqual([
      "2023-02-27",
      "2023-02-28",
      "2023-03-01",
      "2023-03-02",
    ]);
    expect(monthBucketStrategy.range("2022-11-10", "2023-02-01")).toEqual([
      "2022-11",
      "2022-12",
      "2023-01",
      "2023-02",
    ]);
  });
});

const transactions = [
  buildTransaction({ day: "2023-01-05", industry: "Hotels", type: "deposit", amountCents: 1000 }),
  buildTransaction({ day: "2023-01-20", industry: "Airlines", type: "withdraw", amountCents: 300 }),
  buildTransaction({ day: "2023-03-02", industry: "Hotels", type: "withdraw", amountCents: 200 }),
];
const input = {
  transactions,
  strategy: monthBucketStrategy,
  fromDay: "2023-01-01",
  toDay: "2023-03-31",
};

describe("buildVolumeByIndustry", () => {
  it("stacks the moved volume per industry with positional keys", () => {
    const result = buildVolumeByIndustry(input);

    expect(result.series).toEqual([
      { key: "s0", label: "Airlines" },
      { key: "s1", label: "Hotels" },
    ]);
    expect(result.points).toEqual([
      { bucket: "2023-01", s0: 300, s1: 1000 },
      { bucket: "2023-02", s0: 0, s1: 0 },
      { bucket: "2023-03", s0: 0, s1: 200 },
    ]);
  });
});

describe("buildTrend", () => {
  it("adds income and expenses per bucket and keeps a running balance", () => {
    expect(buildTrend(input).points).toEqual([
      { bucket: "2023-01", incomeCents: 1000, expensesCents: 300, balanceCents: 700 },
      { bucket: "2023-02", incomeCents: 0, expensesCents: 0, balanceCents: 700 },
      { bucket: "2023-03", incomeCents: 0, expensesCents: 200, balanceCents: 500 },
    ]);
  });
});

describe("buildWeekdayActivity", () => {
  it("counts transactions per day of the week, Sunday first", () => {
    // 2023-01-01 is a Sunday and 2023-01-04 a Wednesday.
    const week = [
      buildTransaction({ day: "2023-01-01" }),
      buildTransaction({ day: "2023-01-04" }),
      buildTransaction({ day: "2023-01-11" }),
      buildTransaction({ day: "2023-01-07" }),
    ];

    expect(buildWeekdayActivity(week)).toEqual([1, 0, 0, 2, 0, 0, 1]);
  });

  it("returns seven zeros when there is nothing to count", () => {
    expect(buildWeekdayActivity([])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
