import { EMPTY_FILTERS, hasActiveFilters } from "./dashboard-filters";
import { serializeFilters } from "./filter-query";
import { hasFilterParams, parseFilters, parsePage } from "./search-params-codec";

describe("parseFilters", () => {
  it("reads every dimension from a Next.js searchParams object", () => {
    expect(
      parseFilters({
        from: "2023-01-01",
        to: "2023-03-31",
        account: ["Wynn Resorts", "Baker Hughes"],
        industry: "Hotels",
        state: ["TX", "NV"],
      }),
    ).toEqual({
      from: "2023-01-01",
      to: "2023-03-31",
      accounts: ["Baker Hughes", "Wynn Resorts"],
      industries: ["Hotels"],
      states: ["NV", "TX"],
    });
  });

  it("reads URLSearchParams and FormData the same way", () => {
    const query = "from=2023-01-01&state=TX&state=TX&state=NV";
    const form = new FormData();
    form.append("from", "2023-01-01");
    form.append("state", "TX");
    form.append("state", "NV");

    expect(parseFilters(new URLSearchParams(query))).toEqual(parseFilters(form));
  });

  it("ignores invalid values field by field", () => {
    expect(
      parseFilters({
        from: "2023-02-30",
        to: "yesterday",
        account: ["", "   ", "x".repeat(500), "Valid"],
        state: "TX",
      }),
    ).toEqual({ accounts: ["Valid"], industries: [], states: ["TX"] });
  });

  it("refuses dates outside the years the calendar arithmetic supports", () => {
    expect(parseFilters({ from: "1899-12-31", to: "9999-12-31" })).toEqual({
      accounts: [],
      industries: [],
      states: [],
    });
    expect(parseFilters({ from: "1900-01-01", to: "2999-12-31" })).toMatchObject({
      from: "1900-01-01",
      to: "2999-12-31",
    });
  });

  it("swaps reversed date bounds", () => {
    expect(parseFilters({ from: "2023-05-01", to: "2023-01-01" })).toMatchObject({
      from: "2023-01-01",
      to: "2023-05-01",
    });
  });

  it("treats script-like input as plain text", () => {
    const filters = parseFilters({ account: "<script>alert(1)</script>" });
    expect(filters.accounts).toEqual(["<script>alert(1)</script>"]);
  });
});

describe("serializeFilters", () => {
  it("round-trips through parseFilters", () => {
    const filters = {
      from: "2022-01-01",
      to: "2022-12-31",
      accounts: ["A & B", "Zeta"],
      industries: ["Hotels"],
      states: ["TX"],
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });

  it("produces the same query for equal filters in any order", () => {
    const a = serializeFilters({ ...EMPTY_FILTERS, states: ["TX", "NV"] }).toString();
    const b = serializeFilters({ ...EMPTY_FILTERS, states: ["NV", "TX"] }).toString();
    expect(a).toBe(b);
    expect(a).toBe("state=NV&state=TX");
  });

  it("adds the page only after the first one", () => {
    expect(serializeFilters(EMPTY_FILTERS, 1).toString()).toBe("");
    expect(serializeFilters(EMPTY_FILTERS, 3).toString()).toBe("page=3");
  });
});

describe("page and presence helpers", () => {
  it("parses the page defensively", () => {
    expect(parsePage({ page: "4" })).toBe(4);
    expect(parsePage({ page: "0" })).toBe(1);
    expect(parsePage({ page: "abc" })).toBe(1);
    expect(parsePage({})).toBe(1);
  });

  it("detects filter keys, ignoring the page", () => {
    expect(hasFilterParams(new URLSearchParams("page=2"))).toBe(false);
    expect(hasFilterParams(new URLSearchParams("state=TX"))).toBe(true);
  });

  it("knows when filters are active", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, to: "2023-01-01" })).toBe(true);
  });
});
