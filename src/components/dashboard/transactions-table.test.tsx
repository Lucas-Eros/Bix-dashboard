/**
 * @jest-environment jsdom
 */
import { render, screen, within } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { ptBR } from "@/i18n/dictionaries/pt-br";
import type { TransactionsPageDTO } from "@/types/dashboard";
import { TransactionsTable } from "./transactions-table";

const page: TransactionsPageDTO = {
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
  page: 1,
  pageSize: 25,
  totalItems: 2,
  totalPages: 1,
};

describe("TransactionsTable", () => {
  it("renders localized rows with type, signed amount and status", () => {
    render(<TransactionsTable locale="pt-BR" labels={ptBR.transactions} page={page} />);

    expect(screen.getByText("2 transações")).toBeInTheDocument();
    const [, firstRow, secondRow] = screen.getAllByRole("row");
    expect(within(firstRow as HTMLElement).getByText("Receita")).toBeInTheDocument();
    expect(within(firstRow as HTMLElement).getByText("Liquidada")).toBeInTheDocument();
    expect(within(secondRow as HTMLElement).getByText("Despesa")).toBeInTheDocument();
    expect(within(secondRow as HTMLElement).getByText("Pendente")).toBeInTheDocument();
    expect(within(secondRow as HTMLElement).getByText(/-R\$\s14,80/)).toBeInTheDocument();
  });

  it("uses English headers", () => {
    render(<TransactionsTable locale="en" labels={en.transactions} page={page} />);
    expect(screen.getByRole("columnheader", { name: "Amount" })).toBeInTheDocument();
    expect(screen.getByText("Settled")).toBeInTheDocument();
  });

  it("shows an empty state", () => {
    render(
      <TransactionsTable
        locale="en"
        labels={en.transactions}
        page={{ ...page, rows: [], totalItems: 0 }}
      />,
    );
    expect(screen.getByText("No transactions found.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
