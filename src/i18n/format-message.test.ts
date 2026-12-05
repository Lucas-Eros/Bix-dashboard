import { formatMessage, formatPlural } from "./format-message";

describe("formatMessage", () => {
  it("fills placeholders and keeps unknown ones", () => {
    expect(formatMessage("Page {page} of {total}", { page: 2, total: 9 })).toBe("Page 2 of 9");
    expect(formatMessage("Hello {name}", {})).toBe("Hello {name}");
  });
});

describe("formatPlural", () => {
  const message = { one: "{count} transação", other: "{count} transações" };

  it("uses the zero form when provided", () => {
    expect(formatPlural("pt-BR", { ...message, zero: "Nenhuma transação" }, 0)).toBe(
      "Nenhuma transação",
    );
    expect(formatPlural("en", { one: "{count} item", other: "{count} items" }, 0)).toBe("0 items");
  });

  it("picks the plural form and localizes the number", () => {
    expect(formatPlural("pt-BR", message, 1)).toBe("1 transação");
    expect(formatPlural("pt-BR", message, 1500)).toBe("1.500 transações");
    expect(formatPlural("en", { one: "{count} item", other: "{count} items" }, 1500)).toBe(
      "1,500 items",
    );
  });
});
