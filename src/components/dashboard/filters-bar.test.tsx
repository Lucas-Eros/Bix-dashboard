/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { EMPTY_FILTERS, type DashboardFilters } from "@/services/filters/dashboard-filters";
import type { FacetOptions } from "@/services/filters/facet-options";
import { FiltersBar } from "./filters-bar";

const mockApplyFilters = jest.fn(async (formData: FormData) => {
  void formData;
});
const mockClearFilters = jest.fn(async (formData: FormData) => {
  void formData;
});

jest.mock("@/actions/filter-actions", () => ({
  applyFilters: (formData: FormData) => mockApplyFilters(formData),
  clearFilters: (formData: FormData) => mockClearFilters(formData),
}));

const facets: FacetOptions = {
  accounts: [
    { value: "Hyatt", count: 2 },
    { value: "Wynn", count: 1 },
  ],
  industries: [
    { value: "Airlines", count: 1 },
    { value: "Hotels", count: 3 },
  ],
  states: [{ value: "TX", count: 4 }],
};
const bounds = { firstDay: "2021-11-10", lastDay: "2023-11-30", currency: "brl" };

function renderBar(
  filters: DashboardFilters = EMPTY_FILTERS,
  view: "overview" | "transactions" = "overview",
) {
  return render(
    <FiltersBar
      locale="en"
      view={view}
      labels={en.filters}
      filters={filters}
      facets={facets}
      bounds={bounds}
    />,
  );
}

function showFilters() {
  fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
}

/** Opens a dropdown the way the browser does: the <details> opens, then `toggle` fires. */
function openMenu(summaryText: string) {
  const details = screen.getByText(summaryText).closest("details") as HTMLDetailsElement;
  details.open = true;
  fireEvent(details, new Event("toggle"));
  return details;
}

const applyButton = () => screen.getByRole("button", { name: /^Apply/ });

async function apply() {
  await act(async () => {
    fireEvent.click(applyButton());
  });
}

describe("FiltersBar", () => {
  beforeEach(() => {
    mockApplyFilters.mockClear();
    mockClearFilters.mockClear();
  });

  it("shows facet options with counts and the selection summary", () => {
    renderBar({ ...EMPTY_FILTERS, industries: ["Hotels"] });
    showFilters();

    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Hotels/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Airlines/ })).not.toBeChecked();
    expect(screen.getByLabelText("From")).toHaveAttribute("min", "2021-11-10");
  });

  it("keeps edits in a draft until Apply is pressed", async () => {
    renderBar(EMPTY_FILTERS, "transactions");
    showFilters();
    expect(applyButton()).toHaveAccessibleName("Apply");

    fireEvent.click(screen.getByRole("checkbox", { name: /Hotels/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Wynn/ }));
    expect(mockApplyFilters).not.toHaveBeenCalled();
    expect(applyButton()).toHaveAccessibleName("Apply Changes not applied yet");

    await apply();

    expect(mockApplyFilters).toHaveBeenCalledTimes(1);
    const submitted = mockApplyFilters.mock.calls[0]?.[0] as FormData;
    expect(submitted.get("locale")).toBe("en");
    expect(submitted.get("view")).toBe("transactions");
    expect(submitted.getAll("industry")).toEqual(["Hotels"]);
    expect(submitted.getAll("account")).toEqual(["Wynn"]);
  });

  it("applies a period chosen in the date picker only with Apply", async () => {
    renderBar();

    openMenu("Period");
    fireEvent.click(screen.getByRole("button", { name: "Last 30 days" }));
    expect(mockApplyFilters).not.toHaveBeenCalled();

    await apply();

    const submitted = mockApplyFilters.mock.calls[0]?.[0] as FormData;
    expect(submitted.get("from")).toBe("2023-11-01");
    expect(submitted.get("to")).toBe("2023-11-30");
  });

  it("submits a period outside the data instead of blocking on the date fields' limits", async () => {
    // The server keeps such a period (it selects nothing), so the form must not refuse it: the
    // fields sit in a closed popover, where the browser could not even say what is wrong.
    renderBar({ ...EMPTY_FILTERS, from: "2030-01-01", to: "2030-12-31" });
    expect(screen.getByLabelText("To")).toBeInvalid();

    await apply();

    const submitted = mockApplyFilters.mock.calls[0]?.[0] as FormData;
    expect(submitted.get("from")).toBe("2030-01-01");
    expect(submitted.get("to")).toBe("2030-12-31");
  });

  it("clears a period outside the data", async () => {
    renderBar({ ...EMPTY_FILTERS, from: "2030-01-01", to: "2030-12-31" });
    showFilters();
    const clear = screen.getByRole("button", { name: "Clear filters" });
    // jsdom doesn't route a button's formAction, so this checks the form submits at all: the
    // browser only fires `submit` once the fields pass its validation.
    const submit = jest.fn();
    clear.closest("form")?.addEventListener("submit", submit);

    await act(async () => {
      fireEvent.click(clear);
    });

    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("keeps a single dropdown open at a time", () => {
    renderBar();
    showFilters();

    const period = openMenu("Period");
    const accounts = openMenu("Accounts");
    expect(period.open).toBe(false);
    expect(accounts.open).toBe(true);

    const states = openMenu("States");
    expect(accounts.open).toBe(false);
    expect(states.open).toBe(true);
  });

  it("narrows visible options with the search box but keeps hidden selections", () => {
    renderBar({ ...EMPTY_FILTERS, accounts: ["Hyatt"] });
    showFilters();

    const [accountSearch] = screen.getAllByPlaceholderText("Search");
    fireEvent.change(accountSearch as HTMLElement, { target: { value: "wy" } });

    expect(screen.queryByRole("checkbox", { name: /Hyatt/ })).not.toBeInTheDocument();
    expect(document.querySelector('input[type="hidden"][name="account"]')).toHaveValue("Hyatt");
  });

  it("folds the accounts, industries and states behind the Filters button", () => {
    renderBar({ ...EMPTY_FILTERS, accounts: ["Hyatt"], states: ["TX"] });
    const toggle = screen.getByRole("button", { name: "Filters 2 active filters" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("checkbox", { name: /Hyatt/ })).not.toBeInTheDocument();
    // Folded away, the selections still belong to the form.
    expect(document.querySelector('input[name="account"]')).toBeChecked();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("checkbox", { name: /Hyatt/ })).toBeChecked();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeVisible();
  });

  it("disables Clear filters while there is nothing to clear", () => {
    renderBar();
    showFilters();
    const clear = screen.getByRole("button", { name: "Clear filters" });
    expect(clear).toBeDisabled();

    fireEvent.click(screen.getByRole("checkbox", { name: /Hotels/ }));
    expect(clear).toBeEnabled();

    // Only the draft had filters: clearing empties it without a trip to the server.
    fireEvent.click(clear);
    expect(screen.getByRole("checkbox", { name: /Hotels/ })).not.toBeChecked();
    expect(clear).toBeDisabled();
    expect(mockClearFilters).not.toHaveBeenCalled();
    expect(mockApplyFilters).not.toHaveBeenCalled();
  });

  it("counts an applied period as something to clear", () => {
    renderBar({ ...EMPTY_FILTERS, from: "2023-11-01" });
    showFilters();

    expect(screen.getByRole("button", { name: "Clear filters" })).toBeEnabled();
  });
});
