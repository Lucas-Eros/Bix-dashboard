/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { en } from "@/i18n/dictionaries/en";
import type { DayRange } from "@/lib/date-range";
import { formatDayKeyFull, formatDayRange } from "@/lib/format-date";
import { DateRangePicker } from "./date-range-picker";

const bounds = { firstDay: "2021-11-10", lastDay: "2023-11-30" };
const names = { from: "from", to: "to" };

/** The picker is controlled; the filters bar keeps its open state, here a plain state does. */
function Picker({ value, onChange }: { value: DayRange; onChange: (range: DayRange) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <DateRangePicker
      names={names}
      value={value}
      bounds={bounds}
      onChange={onChange}
      open={open}
      onOpenChange={setOpen}
      locale="en"
      labels={en.filters}
    />
  );
}

function renderPicker(value: DayRange = {}) {
  const onChange = jest.fn();
  const view = render(<Picker value={value} onChange={onChange} />);
  return { onChange, ...view };
}

function open(container: HTMLElement) {
  const details = container.querySelector("details") as HTMLDetailsElement;
  details.open = true;
  fireEvent(details, new Event("toggle"));
}

const day = (key: string) => screen.getByRole("button", { name: formatDayKeyFull(key, "en") });

describe("DateRangePicker", () => {
  it("sums up the period on the button", () => {
    const { rerender } = renderPicker();
    expect(screen.getByText("All time", { selector: "summary span" })).toBeInTheDocument();

    rerender(<Picker value={{ from: "2023-11-01", to: "2023-11-30" }} onChange={jest.fn()} />);
    expect(
      screen.getByText(formatDayRange("2023-11-01", "2023-11-30", "en"), {
        selector: "summary span",
      }),
    ).toBeInTheDocument();
  });

  it("picks a range in the calendar, in either order", () => {
    const { container, onChange } = renderPicker();
    open(container);

    expect(screen.getByText("Pick the start date.")).toBeInTheDocument();
    fireEvent.click(day("2023-11-10"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("Now pick the end date.")).toBeInTheDocument();

    fireEvent.click(day("2023-11-03"));
    expect(onChange).toHaveBeenCalledWith({ from: "2023-11-03", to: "2023-11-10" });
  });

  it("opens on the month of the range and stops at the last day with data", () => {
    const { container } = renderPicker({ from: "2023-11-01", to: "2023-11-30" });
    open(container);

    expect(screen.getByText("November 2023")).toBeInTheDocument();
    expect(day("2023-11-15")).toHaveAttribute("aria-pressed", "true");
    expect(day("2023-11-01")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("October 2023")).toBeInTheDocument();
  });

  it("moves between days with the arrow keys, across months", () => {
    const { container } = renderPicker({ from: "2023-11-01", to: "2023-11-01" });
    open(container);

    day("2023-11-01").focus();
    fireEvent.keyDown(day("2023-11-01"), { key: "ArrowLeft" });

    expect(screen.getByText("October 2023")).toBeInTheDocument();
    expect(day("2023-10-31")).toHaveFocus();
  });

  it("applies a shortcut counted back from the last day with data", () => {
    const { container, onChange } = renderPicker();
    open(container);

    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2023-11-24", to: "2023-11-30" });
    expect(screen.getByText(/last day with data/)).toBeInTheDocument();
  });

  it("closes on Escape and on a press outside", () => {
    const { container } = renderPicker();
    const details = container.querySelector("details") as HTMLDetailsElement;

    open(container);
    expect(details.open).toBe(true);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(details.open).toBe(false);
    expect(container.querySelector("summary")).toHaveFocus();

    open(container);
    fireEvent.pointerDown(document.body);
    expect(details.open).toBe(false);
  });

  it("keeps plain date fields for typing exact days", () => {
    const { onChange } = renderPicker({ from: "2023-11-01", to: "2023-11-30" });

    fireEvent.change(screen.getByLabelText("From"), { target: { value: "2023-10-15" } });
    expect(onChange).toHaveBeenCalledWith({ from: "2023-10-15", to: "2023-11-30" });

    fireEvent.change(screen.getByLabelText("To"), { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith({ from: "2023-11-01" });
  });
});
