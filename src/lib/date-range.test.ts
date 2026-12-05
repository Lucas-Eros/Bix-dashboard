import { clampDay, isSameRange, monthWeeks, orderedRange, rangePresets } from "./date-range";

describe("monthWeeks", () => {
  it("lays out a month in Sunday-first weeks, padded with nulls", () => {
    // November 2023 starts on a Wednesday and has 30 days.
    const weeks = monthWeeks("2023-11");

    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([
      null,
      null,
      null,
      "2023-11-01",
      "2023-11-02",
      "2023-11-03",
      "2023-11-04",
    ]);
    expect(weeks[4]).toEqual([
      "2023-11-26",
      "2023-11-27",
      "2023-11-28",
      "2023-11-29",
      "2023-11-30",
      null,
      null,
    ]);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  it("handles leap years", () => {
    expect(monthWeeks("2024-02").flat().filter(Boolean).at(-1)).toBe("2024-02-29");
  });
});

describe("range helpers", () => {
  it("orders the two picked days and clamps to the bounds", () => {
    expect(orderedRange("2023-11-10", "2023-11-03")).toEqual({
      from: "2023-11-03",
      to: "2023-11-10",
    });
    expect(clampDay("2021-01-01", "2021-11-10", "2023-11-30")).toBe("2021-11-10");
    expect(clampDay("2024-01-01", "2021-11-10", "2023-11-30")).toBe("2023-11-30");
    expect(isSameRange({}, { from: undefined })).toBe(true);
    expect(isSameRange({ from: "2023-11-01" }, { to: "2023-11-01" })).toBe(false);
  });
});

describe("rangePresets", () => {
  it("counts back from the last day with data", () => {
    const presets = Object.fromEntries(
      rangePresets("2021-11-10", "2023-11-30").map((preset) => [preset.id, preset.range]),
    );

    expect(presets.last7Days).toEqual({ from: "2023-11-24", to: "2023-11-30" });
    expect(presets.last30Days).toEqual({ from: "2023-11-01", to: "2023-11-30" });
    expect(presets.last12Months).toEqual({ from: "2022-12-01", to: "2023-11-30" });
    expect(presets.allTime).toEqual({});
  });

  it("never starts before the first day with data", () => {
    const presets = Object.fromEntries(
      rangePresets("2023-11-20", "2023-11-30").map((preset) => [preset.id, preset.range]),
    );

    expect(presets.last90Days).toEqual({ from: "2023-11-20", to: "2023-11-30" });
  });

  it("offers only the whole period when there is no data", () => {
    expect(rangePresets(null, null)).toEqual([{ id: "allTime", range: {} }]);
  });
});
