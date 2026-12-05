import { formatCurrency } from "./format-currency";
import { formatDateTime, formatMonthKey } from "./format-date";

// Intl output uses non-breaking spaces; normalize them for readable assertions.
const normalize = (value: string) => value.replace(/\s/g, " ");

describe("formatCurrency", () => {
  it("formats cents with the data currency in each locale", () => {
    expect(normalize(formatCurrency(5565, "brl", "pt-BR"))).toBe("R$ 55,65");
    expect(normalize(formatCurrency(5565, "brl", "en"))).toBe("R$55.65");
    expect(normalize(formatCurrency(-123456, "brl", "pt-BR"))).toBe("-R$ 1.234,56");
  });
});

describe("date formatting", () => {
  const instant = Date.UTC(2023, 3, 28, 16, 10, 0); // 13:10 in São Paulo

  it("formats an instant in the business time zone", () => {
    expect(normalize(formatDateTime(instant, "pt-BR"))).toBe("28/04/2023, 13:10");
    expect(normalize(formatDateTime(instant, "en"))).toBe("4/28/23, 1:10 PM");
  });

  it("formats month keys", () => {
    expect(formatMonthKey("2023-04", "en")).toBe("Apr 2023");
    expect(formatMonthKey("2023-04", "pt-BR")).toBe("abr. de 2023");
  });
});
