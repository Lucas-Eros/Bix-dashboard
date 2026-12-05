import { Card } from "@/components/ui/card";
import { CardEmpty } from "@/components/ui/card.styles";
import type { Dictionary } from "@/i18n/dictionary";
import { formatMessage, formatPlural } from "@/i18n/format-message";
import type { Locale } from "@/i18n/locales";
import {
  Body,
  Busiest,
  BusiestDay,
  Caption,
  Column,
  Day,
  Dot,
  Dots,
  Figure,
  Footer,
  Matrix,
  Peak,
  Total,
} from "./activity-card.styles";

/** Dots per column: a full column is the busiest day of the week. */
const DOT_ROWS = 7;

/** 1 January 2023 was a Sunday, so day `i` of that week is weekday `i`. */
const FIRST_SUNDAY_UTC = Date.UTC(2023, 0, 1);
const DAY_MS = 24 * 60 * 60 * 1000;

function weekdayNames(locale: Locale, weekday: "short" | "long"): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday, timeZone: "UTC" });
  return Array.from({ length: 7 }, (_, day) => formatter.format(FIRST_SUNDAY_UTC + day * DAY_MS));
}

type ActivityCardProps = {
  /** Transactions per day of the week, Sunday first. */
  counts: number[];
  locale: Locale;
  labels: Pick<
    Dictionary["charts"],
    | "activityTitle"
    | "activityDescription"
    | "activityCaption"
    | "busiestDay"
    | "peak"
    | "transactions"
    | "noData"
  >;
  /** Slot of the page grid the card sits in. */
  area?: string;
};

/**
 * Dot matrix of transactions per day of the week, with the busiest day highlighted and the
 * total as the headline figure. Plain HTML: each column is a list item with its count in text.
 */
export function ActivityCard({ counts, locale, labels, area }: ActivityCardProps) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const max = Math.max(0, ...counts);
  const peak = counts.indexOf(max);
  const shortNames = weekdayNames(locale, "short");
  const longNames = weekdayNames(locale, "long");
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });

  return (
    <Card
      titleId="activity-title"
      title={labels.activityTitle}
      description={labels.activityDescription}
      area={area}
    >
      {total === 0 ? (
        <CardEmpty>{labels.noData}</CardEmpty>
      ) : (
        <Body>
          <Matrix>
            {counts.map((count, day) => {
              const lit = count === 0 ? 0 : Math.max(1, Math.round((count / max) * DOT_ROWS));
              const isPeak = day === peak;
              return (
                <Column key={day} data-peak={isPeak}>
                  {isPeak ? (
                    <Peak aria-hidden="true">
                      {formatMessage(labels.peak, { day: shortNames[day] ?? "" })}
                    </Peak>
                  ) : null}
                  <Dots aria-hidden="true">
                    {Array.from({ length: DOT_ROWS }, (_, row) => (
                      <Dot key={row} data-lit={row < lit} />
                    ))}
                  </Dots>
                  <Day aria-hidden="true">{shortNames[day]}</Day>
                  <span className="visually-hidden">
                    {`${longNames[day]}: ${formatPlural(locale, labels.transactions, count)}`}
                  </span>
                </Column>
              );
            })}
          </Matrix>

          <Footer>
            <Total>
              <Figure>{compact.format(total)}</Figure>
              <Caption>{labels.activityCaption}</Caption>
            </Total>
            <Busiest>
              <Caption>{labels.busiestDay}</Caption>
              <BusiestDay>{longNames[peak]}</BusiestDay>
            </Busiest>
          </Footer>
        </Body>
      )}
    </Card>
  );
}
