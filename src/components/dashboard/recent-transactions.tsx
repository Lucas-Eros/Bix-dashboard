import { Card } from "@/components/ui/card";
import { CardEmpty, CardPillLink } from "@/components/ui/card.styles";
import { ArrowDownLeftIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { formatCurrency } from "@/lib/format-currency";
import { formatDateTime } from "@/lib/format-date";
import { signedAmountCents } from "@/services/transactions/transaction";
import type { RecentTransactionsDTO } from "@/types/dashboard";
import {
  Account,
  Amount,
  Figures,
  Item,
  List,
  Main,
  Meta,
  Status,
  TypeIcon,
} from "./recent-transactions.styles";

type RecentTransactionsProps = {
  locale: Locale;
  labels: Dictionary["transactions"];
  recent: RecentTransactionsDTO;
  /** The transactions view with the current filters, for the full history. */
  viewAllHref: string;
  /** Slot of the page grid the card sits in. */
  area?: string;
};

/** Compact list of the newest transactions on the overview; the full history has its own view. */
export function RecentTransactions({
  locale,
  labels,
  recent,
  viewAllHref,
  area,
}: RecentTransactionsProps) {
  return (
    <Card
      titleId="recent-transactions-title"
      title={labels.recentTitle}
      area={area}
      action={
        recent.totalItems > 0 ? (
          <CardPillLink href={viewAllHref}>
            {labels.viewAll}
            <ArrowUpRightIcon />
          </CardPillLink>
        ) : undefined
      }
    >
      {recent.rows.length === 0 ? (
        <CardEmpty>{labels.empty}</CardEmpty>
      ) : (
        <List>
          {recent.rows.map((row) => (
            <Item key={row.id}>
              <TypeIcon data-type={row.type}>
                {row.type === "deposit" ? <ArrowDownLeftIcon /> : <ArrowUpRightIcon />}
              </TypeIcon>
              <Main>
                <Account>{row.account}</Account>
                <Meta>
                  <time dateTime={new Date(row.occurredAt).toISOString()}>
                    {formatDateTime(row.occurredAt, locale)}
                  </time>
                  {` · ${row.industry} · ${row.state}`}
                </Meta>
              </Main>
              <Figures>
                <Amount data-type={row.type}>
                  {formatCurrency(signedAmountCents(row), row.currency, locale)}
                </Amount>
                <Status data-status={row.status}>
                  {`${labels[row.type]} · ${labels[row.status]}`}
                </Status>
              </Figures>
            </Item>
          ))}
        </List>
      )}
    </Card>
  );
}
