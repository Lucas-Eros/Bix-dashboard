/**
 * @jest-environment jsdom
 */
import { render, screen, within } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { ptBR } from "@/i18n/dictionaries/pt-br";
import type { DashboardSummaryDTO } from "@/types/dashboard";
import { SummaryCards } from "./summary-cards";

const summary: DashboardSummaryDTO = {
  currency: "brl",
  metrics: [
    { id: "income", amountCents: 115233454, count: 24951 },
    { id: "expenses", amountCents: 115139718, count: 25049 },
    { id: "pending", amountCents: 0, count: 0 },
    { id: "balance", amountCents: 93736, count: 50000 },
  ],
};

const text = (element: HTMLElement) => element.textContent?.replace(/\s/g, " ");

describe("SummaryCards", () => {
  it("renders the four cards with localized money and counts (pt-BR)", () => {
    render(<SummaryCards locale="pt-BR" labels={ptBR.summary} summary={summary} />);

    const income = screen.getByRole("heading", { name: "Receitas" }).closest("li") as HTMLElement;
    expect(text(within(income).getByText(/R\$/))).toBe("R$ 1.152.334,54");
    expect(within(income).getByText("24.951 transações")).toBeInTheDocument();

    const pending = screen
      .getByRole("heading", { name: "Transações pendentes" })
      .closest("li") as HTMLElement;
    expect(within(pending).getByText("Nenhuma transação")).toBeInTheDocument();

    const balance = screen
      .getByRole("heading", { name: "Saldo total" })
      .closest("li") as HTMLElement;
    expect(text(within(balance).getByText(/R\$/))).toBe("R$ 937,36");
  });

  it("renders English labels and number format", () => {
    render(<SummaryCards locale="en" labels={en.summary} summary={summary} />);

    const expenses = screen.getByRole("heading", { name: "Expenses" }).closest("li") as HTMLElement;
    expect(text(within(expenses).getByText(/R\$/))).toBe("R$1,151,397.18");
    expect(within(expenses).getByText("25,049 transactions")).toBeInTheDocument();
  });
});
