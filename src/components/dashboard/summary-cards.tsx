import type { Dictionary } from "@/i18n/dictionary";
import { formatPlural } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import { formatCurrency } from "@/lib/format-currency";
import type { DashboardSummaryDTO, SummaryMetricDTO, SummaryMetricId } from "@/types/dashboard";
import {
  BalanceCard,
  Count,
  Fill,
  Hero,
  HeroLabel,
  HeroValue,
  InsightsBadge,
  InsightsCard,
  InsightsIcon,
  InsightText,
  InsightValue,
  Metrics,
  Row,
  RowHead,
  RowLabel,
  RowValue,
  Track,
} from "./summary-cards.styles";

type SummaryCardsProps = {
  locale: Locale;
  labels: Dictionary["summary"];
  summary: DashboardSummaryDTO;
  /** Slot of the page grid each card sits in. */
  areas?: { balance?: string; insights?: string };
};

type BreakdownId = Exclude<SummaryMetricId, "balance">;

const BREAKDOWN: BreakdownId[] = ["income", "expenses", "pending"];

/**
 * Two cards from the summary: the balance as the headline figure with income, expenses and
 * pending as striped bars below it, and an insight on how much of the money moved was income.
 */
export function SummaryCards({ locale, labels, summary, areas = {} }: SummaryCardsProps) {
  const byId = new Map(summary.metrics.map((metric) => [metric.id, metric]));
  const balance = byId.get("balance");
  const rows = BREAKDOWN.map((id) => byId.get(id)).filter(
    (metric): metric is SummaryMetricDTO => metric !== undefined,
  );
  const largest = Math.max(1, ...rows.map((metric) => Math.abs(metric.amountCents)));
  const money = (cents: number) => formatCurrency(cents, summary.currency, locale);

  const income = byId.get("income")?.amountCents ?? 0;
  const moved = income + (byId.get("expenses")?.amountCents ?? 0);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });

  return (
    <>
      <BalanceCard aria-labelledby="summary-title" data-area={areas.balance}>
        <h2 id="summary-title" className="visually-hidden">
          {labels.title}
        </h2>
        <Metrics>
          {balance ? (
            <Hero>
              <HeroLabel>{labels.balance}</HeroLabel>
              <HeroValue>{money(balance.amountCents)}</HeroValue>
              <Count>{formatPlural(locale, labels.transactions, balance.count)}</Count>
            </Hero>
          ) : null}
          {rows.map((metric) => (
            <Row key={metric.id} data-metric={metric.id}>
              <RowHead>
                <RowLabel>{labels[metric.id]}</RowLabel>
                <RowValue>{money(metric.amountCents)}</RowValue>
              </RowHead>
              <Track>
                <Fill style={{ width: `${(Math.abs(metric.amountCents) / largest) * 100}%` }} />
              </Track>
              <Count>{formatPlural(locale, labels.transactions, metric.count)}</Count>
            </Row>
          ))}
        </Metrics>
      </BalanceCard>

      <InsightsCard aria-labelledby="insights-title" data-area={areas.insights}>
        <InsightsBadge id="insights-title">
          <InsightsIcon />
          {labels.insights}
        </InsightsBadge>
        <div>
          <InsightValue>{moved > 0 ? percent.format(income / moved) : "—"}</InsightValue>
          <InsightText>{labels.incomeShare}</InsightText>
        </div>
      </InsightsCard>
    </>
  );
}
