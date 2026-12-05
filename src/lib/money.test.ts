import { sumCents } from "./money";

describe("sumCents", () => {
  it("adds integer cents exactly", () => {
    expect(sumCents([10, 20, -5])).toBe(25);
    expect(sumCents([])).toBe(0);
  });

  it("refuses totals outside the safe integer range", () => {
    expect(() => sumCents([Number.MAX_SAFE_INTEGER, 10])).toThrow(RangeError);
  });
});
