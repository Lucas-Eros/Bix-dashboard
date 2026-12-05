/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DashboardShell } from "./dashboard-shell";

let mockPathname = "/en/dashboard";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

/** jsdom has no `matchMedia`; this one reports the drawer layout and lets a test resize. */
let narrow = true;
const mediaListeners = new Set<() => void>();

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      media: query,
      get matches() {
        return narrow;
      },
      addEventListener: (_type: string, listener: () => void) => mediaListeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => mediaListeners.delete(listener),
    }),
  });
});

beforeEach(() => {
  mockPathname = "/en/dashboard";
  narrow = true;
  mediaListeners.clear();
});

function shell() {
  return (
    <DashboardShell menuLabel="Menu" sidebar={<button type="button">Overview</button>}>
      <button type="button">Page action</button>
    </DashboardShell>
  );
}

function openDrawer() {
  // jsdom ignores media queries, so the mobile bar stays display: none here.
  const menuButton = screen.getByRole("button", { name: "Menu", hidden: true });
  fireEvent.click(menuButton);
  return menuButton;
}

const sidebar = () => document.getElementById("dashboard-sidebar");
const main = () => screen.getByRole("main");

describe("DashboardShell drawer", () => {
  it("moves focus into the open drawer and takes the page out of reach", () => {
    render(shell());
    const menuButton = openDrawer();

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(sidebar()).toHaveFocus();
    expect(main()).toHaveAttribute("inert");
    expect(menuButton.closest("[inert]")).toBeNull();
  });

  it("returns focus to the menu button when Escape closes it", () => {
    render(shell());
    const menuButton = openDrawer();

    fireEvent.keyDown(window, { key: "Escape" });

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
    expect(main()).not.toHaveAttribute("inert");
  });

  it("closes when a link navigates, with focus back on the menu button", () => {
    const { rerender } = render(shell());
    const menuButton = openDrawer();

    mockPathname = "/en/dashboard/transactions";
    rerender(shell());

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });

  it("closes when the window widens past the drawer layout", () => {
    render(shell());
    const menuButton = openDrawer();

    narrow = false;
    act(() => mediaListeners.forEach((listener) => listener()));

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(main()).not.toHaveAttribute("inert");
  });
});
