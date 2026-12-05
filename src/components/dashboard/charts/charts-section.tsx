import { Card } from "@/components/ui/card";
import { CardEmpty } from "@/components/ui/card.styles";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { formatCompactCurrency } from "@/lib/format-currency";
import type { ChartSeriesDTO } from "@/types/dashboard";
import { ActivityCard } from "./activity-card";
import { TREND_COLORS } from "./chart-format";
import {
  Legend,
  LegendLine,
  Stat,
  StatLabel,
  StatName,
  Stats,
  StatValue,
  Swatch,
} from "./charts.styles";
import { foldStackedSeries } from "./fold-series";
import { LazyTrendChart, LazyVolumeByIndustryChart } from "./lazy-charts";

type ChartsSectionProps = {
  locale: Locale;
  labels: Dictionary["charts"];
  charts: ChartSeriesDTO;
  /** Slot of the page grid each card sits in. */
  areas?: { volume?: string; trend?: string; activity?: string };
};

/**
 * The three chart cards of the overview. They are siblings (no wrapper), so the page grid
 * places each one on its own.
 */
export function ChartsSection({ locale, labels, charts, areas = {} }: ChartsSectionProps) {
  const isEmpty = charts.trend.points.length === 0;
  const volume = foldStackedSeries(charts.volumeByIndustry, labels.others);
  const noData = <CardEmpty>{labels.noData}</CardEmpty>;
  const trendLegend = [
    { key: "income", label: labels.income, color: TREND_COLORS.income },
    { key: "expenses", label: labels.expenses, color: TREND_COLORS.expenses },
    { key: "balance", label: labels.balance, color: TREND_COLORS.balance },
  ];

  return (
    <>
      <Card
        titleId="volume-chart-title"
        title={labels.stackedTitle}
        description={labels.stackedDescription}
        area={areas.volume}
      >
        {isEmpty ? (
          noData
        ) : (
          <>
            {/* Legend with each industry's total, like the column headers of the reference. */}
            <Stats>
              {volume.series.map((series) => (
                <Stat key={series.key}>
                  <StatLabel title={series.label}>
                    <Swatch style={{ background: series.color }} aria-hidden="true" />
                    <StatName>{series.label}</StatName>
                  </StatLabel>
                  <StatValue>
                    {formatCompactCurrency(series.totalCents, charts.currency, locale)}
                  </StatValue>
                </Stat>
              ))}
            </Stats>
            <LazyVolumeByIndustryChart
              data={volume}
              currency={charts.currency}
              locale={locale}
              totalLabel={labels.total}
            />
          </>
        )}
      </Card>

      <Card
        titleId="trend-chart-title"
        title={labels.lineTitle}
        description={labels.lineDescription}
        area={areas.trend}
      >
        {isEmpty ? (
          noData
        ) : (
          <>
            <Legend>
              {trendLegend.map((item) => (
                <li key={item.key}>
                  <LegendLine style={{ background: item.color }} aria-hidden="true" />
                  {item.label}
                </li>
              ))}
            </Legend>
            <LazyTrendChart
              data={charts.trend}
              currency={charts.currency}
              locale={locale}
              labels={labels}
            />
          </>
        )}
      </Card>

      <ActivityCard
        counts={charts.activityByWeekday}
        locale={locale}
        labels={labels}
        area={areas.activity}
      />
    </>
  );
}
