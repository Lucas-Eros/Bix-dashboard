/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { ptBR } from "@/i18n/dictionaries/pt-br";
import { Sidebar } from "./sidebar";
import { SidebarStateContext } from "./sidebar-state";

let mockPathname = "/en/dashboard";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));
jest.mock("@/actions/auth-actions", () => ({ logout: jest.fn() }));

describe("Sidebar", () => {
  beforeEach(() => {
    mockPathname = "/en/dashboard";
  });

  it("lists the dashboard views and Logout, without a language switcher", () => {
    render(<Sidebar locale="en" dictionary={en} />);

    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/en/dashboard");
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Transactions" })).toHaveAttribute(
      "href",
      "/en/dashboard/transactions",
    );
    expect(screen.getByRole("link", { name: "Transactions" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Português" })).not.toBeInTheDocument();
  });

  it("marks the transactions view as current when it is open", () => {
    mockPathname = "/en/dashboard/transactions";
    render(<Sidebar locale="en" dictionary={en} />);

    expect(screen.getByRole("link", { name: "Transactions" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
  });

  it("folds and unfolds the Dashboard section", () => {
    render(<Sidebar locale="en" dictionary={en} />);
    const section = screen.getByRole("button", { name: "Dashboard" });

    expect(section).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(section);
    expect(section).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(section);
    expect(section).toHaveAttribute("aria-expanded", "true");
  });

  it("asks the shell to collapse or expand", () => {
    const toggleCollapsed = jest.fn();
    render(
      <SidebarStateContext value={{ collapsed: true, toggleCollapsed }}>
        <Sidebar locale="en" dictionary={en} />
      </SidebarStateContext>,
    );
    const collapse = screen.getByRole("button", { name: en.navigation.toggleSidebar });

    expect(collapse).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(collapse);
    expect(toggleCollapsed).toHaveBeenCalledTimes(1);
  });

  it("is translated", () => {
    mockPathname = "/pt-BR/dashboard";
    render(<Sidebar locale="pt-BR" dictionary={ptBR} />);

    expect(screen.getByRole("link", { name: "Visão geral" })).toHaveAttribute(
      "href",
      "/pt-BR/dashboard",
    );
    expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });
});
