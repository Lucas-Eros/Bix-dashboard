import type { ReactNode } from "react";
import { CardHeader } from "@/components/ui/card.styles";
import { LoadingStatus } from "@/components/ui/skeleton";
import {
  AmountBone,
  ApplyPill,
  AvatarBone,
  BadgeBone,
  Between,
  CaptionBone,
  CellBone,
  ColumnBone,
  DotBone,
  Dots,
  EndStack,
  FigureBone,
  Filters,
  HeadCellBone,
  HeaderActions,
  HeadingBone,
  HeroBone,
  InsightsSkeletonCard,
  KeyBone,
  Keys,
  LanguagePill,
  Legend,
  LineBone,
  Metric,
  NoteBone,
  PageHeader,
  Pagination,
  PeriodPill,
  PillBone,
  Plot,
  Row,
  Rows,
  SkeletonCardRoot,
  Stack,
  StepBone,
  Table,
  TableHead,
  TableRow,
  TitleBone,
  TogglePill,
  TrackBone,
} from "./dashboard-skeletons.styles";

/**
 * Placeholders in the shape of each section, shown while it streams in: same cards, same grid
 * areas and roughly the same lines, so nothing jumps when the data arrives. Only the first
 * placeholder of a group carries a `label`, announced once to screen readers.
 */

/** Column heights (in % of the plot) of the chart placeholders: fixed, so renders match. */
const VOLUME_COLUMNS = [52, 44, 61, 36, 72, 49, 66, 22, 58, 69, 42, 75, 51, 38, 63, 55];
const TREND_COLUMNS = [18, 26, 22, 34, 30, 41, 37, 48, 44, 55, 51, 63, 58, 70, 66, 78, 74, 85];

function Repeat({ times, children }: { times: number; children: (index: number) => ReactNode }) {
  return <>{Array.from({ length: times }, (_, index) => children(index))}</>;
}

function SkeletonCard({
  area,
  label,
  action,
  children,
}: {
  /** Slot of the page grid the card sits in (see the overview layout). */
  area?: string;
  label?: string;
  /** Placeholder for the control on the right of the title. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SkeletonCardRoot data-area={area}>
      {label ? <LoadingStatus label={label} /> : null}
      <CardHeader as="div">
        <TitleBone />
        {action}
      </CardHeader>
      {children}
    </SkeletonCardRoot>
  );
}

/** A plot area: columns standing on a baseline, like the bars of the charts. */
export function ChartAreaSkeleton({
  height,
  columns = VOLUME_COLUMNS,
}: {
  height: number;
  columns?: number[];
}) {
  return (
    <Plot style={{ height }}>
      {columns.map((column, index) => (
        <ColumnBone key={index} style={{ height: `${column}%` }} />
      ))}
    </Plot>
  );
}

/** The period, Filters and Apply pills. */
export function FiltersSkeleton({ label }: { label: string }) {
  return (
    <Filters>
      <LoadingStatus label={label} />
      <PeriodPill />
      <TogglePill />
      <ApplyPill />
    </Filters>
  );
}

/** Page title, filters and language switcher, for the route-level loading state. */
export function PageHeaderSkeleton({ label }: { label: string }) {
  return (
    <PageHeader>
      <HeadingBone />
      <HeaderActions>
        <FiltersSkeleton label={label} />
        <LanguagePill />
      </HeaderActions>
    </PageHeader>
  );
}

export function ChartsSkeleton({
  label,
  areas,
}: {
  label?: string;
  /** Slots of the page grid the three cards sit in. */
  areas: { volume?: string; trend?: string; activity?: string };
}) {
  return (
    <>
      <SkeletonCard area={areas.volume} label={label}>
        <Legend>
          <Repeat times={5}>
            {(index) => (
              <Stack key={index}>
                <CaptionBone />
                <FigureBone />
              </Stack>
            )}
          </Repeat>
        </Legend>
        <ChartAreaSkeleton height={240} />
      </SkeletonCard>

      <SkeletonCard area={areas.trend}>
        <Keys>
          <Repeat times={3}>{(index) => <KeyBone key={index} />}</Repeat>
        </Keys>
        <ChartAreaSkeleton height={200} columns={TREND_COLUMNS} />
      </SkeletonCard>

      <SkeletonCard area={areas.activity}>
        <Dots>
          <Repeat times={42}>{(index) => <DotBone key={index} />}</Repeat>
        </Dots>
        <Stack>
          <HeroBone />
          <CaptionBone />
        </Stack>
      </SkeletonCard>
    </>
  );
}

export function SummarySkeleton({
  label,
  areas,
}: {
  label?: string;
  /** Slots of the page grid the two cards sit in. */
  areas: { balance?: string; insights?: string };
}) {
  return (
    <>
      <SkeletonCardRoot data-area={areas.balance}>
        {label ? <LoadingStatus label={label} /> : null}
        <Stack>
          <CaptionBone />
          <HeroBone />
          <NoteBone />
        </Stack>
        <Repeat times={3}>
          {(index) => (
            <Metric key={index}>
              <Between>
                <CaptionBone />
                <AmountBone />
              </Between>
              <TrackBone />
              <NoteBone />
            </Metric>
          )}
        </Repeat>
      </SkeletonCardRoot>

      <InsightsSkeletonCard data-area={areas.insights}>
        <BadgeBone />
        <Stack>
          <HeroBone />
          <LineBone />
          <NoteBone />
        </Stack>
      </InsightsSkeletonCard>
    </>
  );
}

export function RecentTransactionsSkeleton({ label, area }: { label?: string; area?: string }) {
  return (
    <SkeletonCard area={area} label={label} action={<PillBone />}>
      <Rows>
        <Repeat times={5}>
          {(index) => (
            <Row key={index}>
              <AvatarBone />
              <Stack>
                <LineBone />
                <NoteBone />
              </Stack>
              <EndStack>
                <AmountBone />
                <NoteBone />
              </EndStack>
            </Row>
          )}
        </Repeat>
      </Rows>
    </SkeletonCard>
  );
}

/** Widths (in % of the cell) cycled through the rows, so the columns look like real text. */
const CELL_WIDTHS = [
  [82, 64, 72, 40, 58, 70, 66],
  [76, 80, 56, 40, 64, 62, 54],
  [82, 58, 84, 40, 58, 76, 66],
  [76, 72, 64, 40, 64, 58, 54],
];

export function TransactionsSkeleton({ label }: { label?: string }) {
  return (
    <SkeletonCardRoot>
      {label ? <LoadingStatus label={label} /> : null}
      <CaptionBone />
      <Table>
        <TableHead>
          <Repeat times={7}>{(index) => <HeadCellBone key={index} />}</Repeat>
        </TableHead>
        <Repeat times={10}>
          {(row) => (
            <TableRow key={row}>
              {(CELL_WIDTHS[row % CELL_WIDTHS.length] ?? []).map((width, cell) => (
                <CellBone key={cell} style={{ width: `${width}%` }} />
              ))}
            </TableRow>
          )}
        </Repeat>
      </Table>
      <Pagination>
        <StepBone />
        <NoteBone />
        <StepBone />
      </Pagination>
    </SkeletonCardRoot>
  );
}
