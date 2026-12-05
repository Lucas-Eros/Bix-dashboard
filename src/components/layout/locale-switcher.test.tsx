/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleSwitcher } from "./locale-switcher";

let mockPathname = "/en/dashboard";
let mockSearch = "";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/actions/locale-actions", () => ({ changeLocale: jest.fn() }));

describe("LocaleSwitcher", () => {
  beforeEach(() => {
    mockPathname = "/en/dashboard";
    mockSearch = "";
  });

  it("sends the current path and query so the same view reloads in the new language", () => {
    mockPathname = "/pt-BR/dashboard";
    mockSearch = "state=TX&page=2";
    const { container } = render(<LocaleSwitcher currentLocale="pt-BR" label="Idioma" />);

    expect(container.querySelector('input[name="redirectTo"]')).toHaveValue(
      "/pt-BR/dashboard?state=TX&page=2",
    );
    expect(screen.getByRole("button", { name: "Português" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("value", "en");
  });

  it("does not resubmit the current language", () => {
    render(<LocaleSwitcher currentLocale="en" label="Language" />);
    const current = screen.getByRole("button", { name: "English" });
    expect(current).toBeDisabled();
    fireEvent.click(current);
  });
});
