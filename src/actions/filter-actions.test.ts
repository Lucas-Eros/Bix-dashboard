import type { DashboardFilters } from "@/services/filters/dashboard-filters";
import type { FilterStore } from "@/services/filters/filter-store";
import { applyFilters, clearFilters } from "./filter-actions";

const mockFilterStore: jest.Mocked<FilterStore> = {
  load: jest.fn(),
  save: jest.fn(),
  clear: jest.fn(),
};
const mockVerifySession = jest.fn();

const mockNormalize = jest.fn(async (filters: DashboardFilters) => filters);

jest.mock("@/services/container", () => ({ getFilterStore: () => mockFilterStore }));
jest.mock("@/services/dashboard/dashboard-queries", () => ({
  normalizeDashboardFilters: (filters: DashboardFilters) => mockNormalize(filters),
}));
jest.mock("@/services/auth/session-dal", () => ({
  verifySession: (locale: string) => mockVerifySession(locale),
}));
jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

function formData(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("applyFilters", () => {
  beforeEach(() => jest.clearAllMocks());

  it("saves and redirects with the filters the data knows, not the raw input", async () => {
    mockNormalize.mockImplementationOnce(async (filters) => ({ ...filters, accounts: [] }));

    await expect(
      applyFilters(
        formData([
          ["locale", "en"],
          ["account", "Gone Inc"],
          ["state", "TX"],
        ]),
      ),
    ).rejects.toThrow("REDIRECT:/en/dashboard?state=TX");

    expect(mockFilterStore.save).toHaveBeenCalledWith({
      accounts: [],
      industries: [],
      states: ["TX"],
    });
  });

  it("checks the session, saves canonical filters and reloads the dashboard", async () => {
    await expect(
      applyFilters(
        formData([
          ["locale", "en"],
          ["state", "TX"],
          ["state", "NV"],
          ["from", "2023-01-01"],
          ["to", "invalid"],
        ]),
      ),
    ).rejects.toThrow("REDIRECT:/en/dashboard?from=2023-01-01&state=NV&state=TX");

    expect(mockVerifySession).toHaveBeenCalledWith("en");
    expect(mockFilterStore.save).toHaveBeenCalledWith({
      from: "2023-01-01",
      accounts: [],
      industries: [],
      states: ["NV", "TX"],
    });
  });

  it("does nothing when the session check redirects", async () => {
    mockVerifySession.mockImplementationOnce(() => {
      throw new Error("REDIRECT:/en/login");
    });

    await expect(applyFilters(formData([["locale", "en"]]))).rejects.toThrow("REDIRECT:/en/login");
    expect(mockFilterStore.save).not.toHaveBeenCalled();
  });

  it("reloads the view the form was sent from", async () => {
    await expect(
      applyFilters(
        formData([
          ["locale", "pt-BR"],
          ["view", "transactions"],
          ["industry", "Hotels"],
        ]),
      ),
    ).rejects.toThrow("REDIRECT:/pt-BR/dashboard/transactions?industry=Hotels");
  });

  it("falls back to the overview for an unknown view", async () => {
    await expect(
      applyFilters(
        formData([
          ["locale", "en"],
          ["view", "//evil.com"],
        ]),
      ),
    ).rejects.toThrow("REDIRECT:/en/dashboard");
  });
});

describe("clearFilters", () => {
  it("forgets saved filters and opens the unfiltered dashboard", async () => {
    await expect(clearFilters(formData([["locale", "pt-BR"]]))).rejects.toThrow(
      "REDIRECT:/pt-BR/dashboard",
    );
    expect(mockFilterStore.clear).toHaveBeenCalled();
  });

  it("stays on the transactions view", async () => {
    await expect(
      clearFilters(
        formData([
          ["locale", "en"],
          ["view", "transactions"],
        ]),
      ),
    ).rejects.toThrow("REDIRECT:/en/dashboard/transactions");
  });
});
