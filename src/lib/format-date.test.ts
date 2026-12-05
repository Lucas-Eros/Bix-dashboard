import { formatDayRange } from "./format-date";

describe("formatDayRange", () => {
  it("shares what both days have in common", () => {
    expect(formatDayRange("2023-11-06", "2023-11-17", "pt-BR")).toBe("6 – 17 de nov. de 2023");
    expect(formatDayRange("2023-10-30", "2023-11-02", "en")).toBe("Oct 30 – Nov 2, 2023");
  });

  it("uses plain spaces, so the server and the browser render the same text", () => {
    expect(formatDayRange("2023-11-06", "2023-11-17", "en")).not.toMatch(/[  ]/);
  });
});
