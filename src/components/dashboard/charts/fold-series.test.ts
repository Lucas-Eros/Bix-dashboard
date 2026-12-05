import type { StackedSeriesDTO } from "@/types/dashboard";
import { CHART_COLORS, OTHERS_COLOR } from "./chart-format";
import { foldStackedSeries, OTHERS_KEY } from "./fold-series";

const data: StackedSeriesDTO = {
  granularity: "month",
  series: [
    { key: "s0", label: "Airlines" },
    { key: "s1", label: "Hotels" },
    { key: "s2", label: "Mail" },
    { key: "s3", label: "Retail" },
  ],
  points: [
    { bucket: "2023-01", s0: 100, s1: 10, s2: 50, s3: 1 },
    { bucket: "2023-02", s0: 100, s1: 20, s2: 50, s3: 2 },
  ],
};

describe("foldStackedSeries", () => {
  it("keeps every series, with its total and palette color, when they all fit", () => {
    const result = foldStackedSeries(data, "Others");

    expect(result.points).toBe(data.points);
    expect(result.series).toEqual([
      { key: "s0", label: "Airlines", totalCents: 200, color: CHART_COLORS[0] },
      { key: "s1", label: "Hotels", totalCents: 30, color: CHART_COLORS[1] },
      { key: "s2", label: "Mail", totalCents: 100, color: CHART_COLORS[2] },
      { key: "s3", label: "Retail", totalCents: 3, color: CHART_COLORS[3] },
    ]);
  });

  it("folds the smallest series into 'others', keeping the original order of the rest", () => {
    const result = foldStackedSeries(data, "Others", 2);

    expect(result.series).toEqual([
      { key: "s0", label: "Airlines", totalCents: 200, color: CHART_COLORS[0] },
      { key: "s2", label: "Mail", totalCents: 100, color: CHART_COLORS[1] },
      { key: OTHERS_KEY, label: "Others", totalCents: 33, color: OTHERS_COLOR },
    ]);
    expect(result.points).toEqual([
      { bucket: "2023-01", s0: 100, s2: 50, [OTHERS_KEY]: 11 },
      { bucket: "2023-02", s0: 100, s2: 50, [OTHERS_KEY]: 22 },
    ]);
  });
});
