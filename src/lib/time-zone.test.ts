import {
  addDays,
  addMonths,
  daysBetween,
  endOfDay,
  isDayKey,
  startOfDay,
  toDayKey,
  toMonthKey,
} from "./time-zone";

describe("time zone helpers (America/Sao_Paulo, UTC-3)", () => {
  it("builds day and month keys in the business time zone", () => {
    // 2023-01-01T01:00Z is still Dec 31 in São Paulo.
    const instant = Date.UTC(2023, 0, 1, 1, 0, 0);
    expect(toDayKey(instant)).toBe("2022-12-31");
    expect(toMonthKey(instant)).toBe("2022-12");
  });

  it("computes start and end of a local day", () => {
    expect(startOfDay("2023-04-28")).toBe(Date.UTC(2023, 3, 28, 3, 0, 0));
    expect(endOfDay("2023-04-28")).toBe(Date.UTC(2023, 3, 29, 3, 0, 0) - 1);
  });

  it("validates day keys", () => {
    expect(isDayKey("2023-02-28")).toBe(true);
    expect(isDayKey("2023-02-30")).toBe(false);
    expect(isDayKey("2023-2-1")).toBe(false);
  });

  it("does calendar arithmetic", () => {
    expect(addDays("2023-12-31", 1)).toBe("2024-01-01");
    expect(daysBetween("2023-01-01", "2023-03-01")).toBe(59);
    expect(addMonths("2023-12", 1)).toBe("2024-01");
  });
});
