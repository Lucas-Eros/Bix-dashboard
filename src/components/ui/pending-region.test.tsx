/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { FormPendingReporter, PendingProvider, PendingRegion } from "./pending-region";

describe("PendingRegion", () => {
  it("is busy while a form reporting to it is being submitted", async () => {
    let finish: () => void = () => {};
    const action = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );

    render(
      <PendingProvider>
        <form action={action}>
          <FormPendingReporter />
          <button type="submit">Apply</button>
        </form>
        <PendingRegion>
          <p>Cards</p>
        </PendingRegion>
      </PendingProvider>,
    );
    const region = screen.getByText("Cards").parentElement as HTMLElement;
    expect(region).toHaveAttribute("data-pending", "false");

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    });
    expect(region).toHaveAttribute("data-pending", "true");
    expect(region).toHaveAttribute("aria-busy", "true");

    await act(async () => finish());
    expect(region).toHaveAttribute("data-pending", "false");
    expect(region).not.toHaveAttribute("aria-busy");
  });

  it("stays idle without a provider", () => {
    render(
      <PendingRegion>
        <p>Cards</p>
      </PendingRegion>,
    );
    expect(screen.getByText("Cards").parentElement).toHaveAttribute("data-pending", "false");
  });
});
