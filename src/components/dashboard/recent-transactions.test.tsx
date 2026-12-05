/**
 * @jest-environment jsdom
 */
import { render, screen, within } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { ptBR } from "@/i18n/dictionaries/pt-br";
import type { RecentTransactionsDTO } from "@/types/dashboard";
import { RecentTransactions } from "./recent-transactions";

const recent: RecentTransactionsDTO = {
  rows: [
    {
      id: 1,
      occurredAt: Date.UTC(2023, 3, 28, 16, 10),
      account: "Baker Hughes",
      industry: "Oil and Gas Equipment",
      state: "TX",
      type: "deposit",
      amountCents: 5565,
      currency: "brl",
      status: "settled",
    },
    {
      id: 2,
      occurredAt: Date.UTC(2023, 3, 27, 12, 0),
      account: "Wynn Resorts",
      industry: "Hotels",
      state: "NV",
      type: "withdraw",
      amountCents: 1480,
      currency: "brl",
      status: "pending",
    },
  ],
  totalItems: 120,
};

const href = "/pt-BR/dashboard/transactions?state=TX";

describe("RecentTransactions", () => {
  it("lists the newest transactions with signed amounts and links to the full history", () => {
    render(
      <RecentTransactions
        locale="pt-BR"
        labels={ptBR.transactions}
        recent={recent}
        viewAllHref={href}
      />,
    );

    expect(screen.getByRole("heading", { name: "Últimas transações" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todas as transações" })).toHaveAttribute(
      "href",
      href,
    );

    const [first, second] = screen.getAllByRole("listitem");
    expect(within(first as HTMLElement).getByText("Baker Hughes")).toBeInTheDocument();
    expect(within(first as HTMLElement).getByText("Receita · Liquidada")).toBeInTheDocument();
    expect(within(second as HTMLElement).getByText(/-R\$\s14,80/)).toBeInTheDocument();
    expect(within(second as HTMLElement).getByText("Despesa · Pendente")).toBeInTheDocument();
  });

  it("is translated", () => {
    render(
      <RecentTransactions
        locale="en"
        labels={en.transactions}
        recent={recent}
        viewAllHref={href}
      />,
    );
    expect(screen.getByRole("heading", { name: "Latest transactions" })).toBeInTheDocument();
    expect(screen.getByText("Income · Settled")).toBeInTheDocument();
  });

  it("shows an empty state without the link", () => {
    render(
      <RecentTransactions
        locale="en"
        labels={en.transactions}
        recent={{ rows: [], totalItems: 0 }}
        viewAllHref={href}
      />,
    );
    expect(screen.getByText("No transactions found.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
