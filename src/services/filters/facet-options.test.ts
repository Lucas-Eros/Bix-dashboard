import { buildTransaction } from "@/test/transaction-factory";
import { EMPTY_FILTERS } from "./dashboard-filters";
import { buildFacetOptions } from "./facet-options";

const transactions = [
  buildTransaction({ day: "2023-01-10", account: "Hyatt", industry: "Hotels", state: "IL" }),
  buildTransaction({ day: "2023-01-11", account: "Hyatt", industry: "Hotels", state: "IL" }),
  buildTransaction({ day: "2023-02-10", account: "Wynn", industry: "Hotels", state: "NV" }),
  buildTransaction({ day: "2023-03-10", account: "JetBlue", industry: "Airlines", state: "NY" }),
];

describe("buildFacetOptions", () => {
  it("lists every value with counts when nothing is selected", () => {
    const options = buildFacetOptions(transactions, EMPTY_FILTERS);

    expect(options.industries).toEqual([
      { value: "Airlines", count: 1 },
      { value: "Hotels", count: 3 },
    ]);
    expect(options.accounts.map((option) => option.value)).toEqual(["Hyatt", "JetBlue", "Wynn"]);
  });

  it("narrows other dimensions but keeps alternatives in the selected one", () => {
    const options = buildFacetOptions(transactions, { ...EMPTY_FILTERS, industries: ["Hotels"] });

    expect(options.accounts).toEqual([
      { value: "Hyatt", count: 2 },
      { value: "Wynn", count: 1 },
    ]);
    expect(options.states.map((option) => option.value)).toEqual(["IL", "NV"]);
    // The industry list ignores its own selection, so the user can switch to Airlines.
    expect(options.industries).toEqual([
      { value: "Airlines", count: 1 },
      { value: "Hotels", count: 3 },
    ]);
  });

  it("applies the period to every dimension", () => {
    const options = buildFacetOptions(transactions, { ...EMPTY_FILTERS, from: "2023-02-01" });
    expect(options.accounts.map((option) => option.value)).toEqual(["JetBlue", "Wynn"]);
  });

  it("keeps selected values that no longer match, with a zero count", () => {
    const options = buildFacetOptions(transactions, {
      ...EMPTY_FILTERS,
      industries: ["Airlines"],
      accounts: ["Hyatt"],
    });

    expect(options.accounts).toEqual([
      { value: "Hyatt", count: 0 },
      { value: "JetBlue", count: 1 },
    ]);
  });
});
