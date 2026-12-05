import { ArrowDownLeftIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import type { Dictionary } from "@/i18n/dictionary";
import { formatPlural } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import { formatCurrency } from "@/lib/format-currency";
import { formatDateTime } from "@/lib/format-date";
import { signedAmountCents } from "@/services/transactions/transaction";
import type { TransactionsPageDTO } from "@/types/dashboard";
import {
  AccountCell,
  Caption,
  DateCell,
  Empty,
  NumericCell,
  NumericHeader,
  Scroll,
  StatusBadge,
  Table,
  TypeLabel,
} from "./transactions-table.styles";

type TransactionsTableProps = {
  locale: Locale;
  labels: Dictionary["transactions"];
  page: TransactionsPageDTO;
};

export function TransactionsTable({ locale, labels, page }: TransactionsTableProps) {
  if (page.totalItems === 0) {
    return <Empty>{labels.empty}</Empty>;
  }

  return (
    <Scroll>
      <Table>
        <Caption>{formatPlural(locale, labels.total, page.totalItems)}</Caption>
        <thead>
          <tr>
            <th scope="col">{labels.date}</th>
            <th scope="col">{labels.account}</th>
            <th scope="col">{labels.industry}</th>
            <th scope="col">{labels.state}</th>
            <th scope="col">{labels.type}</th>
            <NumericHeader scope="col">{labels.amount}</NumericHeader>
            <th scope="col">{labels.status}</th>
          </tr>
        </thead>
        <tbody>
          {page.rows.map((row) => (
            <tr key={row.id}>
              <DateCell>{formatDateTime(row.occurredAt, locale)}</DateCell>
              <AccountCell>{row.account}</AccountCell>
              <td>{row.industry}</td>
              <td>{row.state}</td>
              <td>
                <TypeLabel data-type={row.type}>
                  {row.type === "deposit" ? <ArrowDownLeftIcon /> : <ArrowUpRightIcon />}
                  {labels[row.type]}
                </TypeLabel>
              </td>
              <NumericCell data-type={row.type}>
                {formatCurrency(signedAmountCents(row), row.currency, locale)}
              </NumericCell>
              <td>
                <StatusBadge data-status={row.status}>{labels[row.status]}</StatusBadge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Scroll>
  );
}
