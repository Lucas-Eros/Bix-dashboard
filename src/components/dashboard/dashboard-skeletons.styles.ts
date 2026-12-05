"use client";

import styled, { css } from "styled-components";
import { cardSurface } from "@/components/ui/card.styles";
import { Bone } from "@/components/ui/skeleton.styles";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

/* The card around each placeholder group: the same surface as the real cards. */
export const SkeletonCardRoot = styled.div`
  ${cardSurface}
`;

/* The insights card spreads its badge and its text over the full height, like the real one. */
export const InsightsSkeletonCard = styled(SkeletonCardRoot)`
  justify-content: space-between;
`;

/* Text-like shapes, sized after the type they stand in for. */
export const TitleBone = styled(Bone)`
  width: min(12rem, 60%);
  height: 1.25rem;
`;

export const CaptionBone = styled(Bone)`
  width: 6rem;
  height: 0.75rem;
`;

export const FigureBone = styled(Bone)`
  width: 5rem;
  height: 1.375rem;
`;

export const HeroBone = styled(Bone)`
  width: min(11rem, 80%);
  height: 2.75rem;
  border-radius: ${theme.radii.md};
`;

export const LineBone = styled(Bone)`
  width: min(10rem, 90%);
  height: 0.875rem;
`;

export const NoteBone = styled(Bone)`
  width: 4.5rem;
  height: 0.625rem;
`;

export const AmountBone = styled(Bone)`
  width: 5.5rem;
  height: 0.875rem;
`;

export const Stack = styled.div`
  display: grid;
  gap: ${theme.space[2]};
  align-content: start;
  min-width: 0;
`;

export const EndStack = styled(Stack)`
  justify-items: end;
`;

export const Between = styled.div`
  display: flex;
  gap: ${theme.space[3]};
  align-items: center;
  justify-content: space-between;
`;

/* Header: the pills of the filters row, as tall as the title row like the real ones. */
export const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: flex-end;
  min-height: 3rem;

  ${media.below("phone")} {
    width: 100%;
  }
`;

const filterPill = css`
  height: ${theme.sizes.control.xl};
  border-radius: ${theme.radii.pill};
`;

export const PeriodPill = styled(Bone)`
  ${filterPill}
  width: 13.5rem;

  ${media.below("phone")} {
    flex: 1 1 100%;
    width: auto;
    margin-inline-end: var(--filters-end-reserve, 0px);
  }
`;

const growOnPhone = css`
  ${media.below("phone")} {
    flex: 1;
    width: auto;
  }
`;

export const TogglePill = styled(Bone)`
  ${filterPill}
  width: 7.5rem;
  ${growOnPhone}
`;

export const ApplyPill = styled(Bone)`
  ${filterPill}
  width: 6.25rem;
  ${growOnPhone}
`;

/* Same app bar as the real header: the title centered on the menu button's row. */
export const PageHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[4]} ${theme.space[6]};
  align-items: center;
  justify-content: space-between;
  min-height: 3rem;

  ${media.below("tablet")} {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const HeadingBone = styled(Bone)`
  width: 12rem;
  height: 2.25rem;
  border-radius: ${theme.radii.md};

  ${media.below("tablet")} {
    align-self: center;
    width: 9rem;
    height: 1.75rem;
    margin-block: 0.375rem;
  }
`;

/* Same rows as the real header when the view is too narrow for one (see page-header). */
export const HeaderActions = styled.div`
  display: flex;
  flex: 1 1 auto;
  gap: ${theme.space[2]};
  align-items: flex-start;
  justify-content: flex-end;
  min-width: 0;

  ${media.above("tablet")} {
    @container view (max-width: 60rem) {
      display: contents;

      && > * {
        flex-basis: 100%;
        order: 2;
      }
    }
  }

  ${media.below("phone")} {
    --filters-end-reserve: calc(5.5rem + ${theme.space[2]});

    position: relative;
  }
`;

/* Centered on the 3rem row of pills, like the real switcher. */
export const LanguagePill = styled(Bone)`
  flex: none;
  width: 7.75rem;
  height: ${theme.sizes.control.xl};
  margin-block: 0.125rem;
  border-radius: ${theme.radii.pill};

  ${media.above("tablet")} {
    @container view (max-width: 60rem) {
      && {
        flex-basis: auto;
        order: 1;
      }
    }
  }

  ${media.below("phone")} {
    position: absolute;
    top: 0;
    right: 0;
    width: 5.5rem;
    margin: 0;
  }
`;

/* Charts: columns standing on a baseline. */
export const Plot = styled.div`
  display: flex;
  gap: clamp(0.25rem, 1.2%, 0.75rem);
  align-items: flex-end;
  margin-top: auto;
  padding-bottom: 1px;
  border-bottom: 1px solid ${theme.colors.hairline};
`;

export const ColumnBone = styled(Bone)`
  flex: 1;
  min-width: 0;
  border-radius: ${theme.radii.xs} ${theme.radii.xs} 0 0;
`;

export const Legend = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
  gap: ${theme.space[4]};
`;

export const Keys = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[3]};
`;

export const KeyBone = styled(Bone)`
  width: 4.5rem;
  height: 0.75rem;
`;

export const Dots = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.625rem;
  justify-items: center;
  margin-block: auto;
`;

export const DotBone = styled(Bone)`
  width: 0.875rem;
  height: 0.875rem;
  border-radius: ${theme.radii.circle};
`;

/* Summary: the metric rows of the balance card. */
export const Metric = styled.div`
  display: grid;
  gap: ${theme.space[2]};
`;

export const TrackBone = styled(Bone)`
  width: 100%;
  height: 0.5rem;
  border-radius: ${theme.radii.pill};
`;

export const BadgeBone = styled(Bone)`
  width: 6.5rem;
  height: ${theme.sizes.control.sm};
  border-radius: ${theme.radii.pill};
`;

/* Latest transactions: icon, account and amount per row. */
export const PillBone = styled(Bone)`
  width: 6.5rem;
  height: ${theme.sizes.control.md};
  border-radius: ${theme.radii.pill};
`;

export const Rows = styled.div`
  display: grid;
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: ${theme.space[3]};
  align-items: center;
  padding-block: ${theme.space[3]};
  border-bottom: 1px solid ${theme.colors.hairline};

  &:last-child {
    border-bottom: 0;
  }
`;

export const AvatarBone = styled(Bone)`
  width: ${theme.sizes.control.lg};
  height: ${theme.sizes.control.lg};
  border-radius: ${theme.radii.circle};
`;

/* Transactions: a table of seven columns and the pagination below it. */
export const Table = styled.div`
  display: grid;
  overflow: hidden;
`;

const tableLine = css`
  display: grid;
  grid-template-columns: 1.4fr 1.5fr 1.7fr 0.6fr 1fr 1fr 0.9fr;
  gap: ${theme.space[6]};
  align-items: center;
  border-bottom: 1px solid ${theme.colors.hairline};

  /* Small screens keep the date, the account and the amount. */
  ${media.below("compact")} {
    grid-template-columns: 1.4fr 1.5fr 1fr;

    & > :nth-child(n + 4):not(:nth-child(6)) {
      display: none;
    }
  }
`;

export const TableHead = styled.div`
  ${tableLine}
  padding: 0 ${theme.space[1]} ${theme.space[3]};
`;

export const TableRow = styled.div`
  ${tableLine}
  min-height: 3.25rem;
  padding: 0 ${theme.space[1]};

  &:last-child {
    border-bottom: 0;
  }
`;

export const HeadCellBone = styled(Bone)`
  width: 3.5rem;
  max-width: 100%;
  height: 0.625rem;
`;

export const CellBone = styled(Bone)`
  height: 0.75rem;
`;

export const Pagination = styled.div`
  display: flex;
  gap: ${theme.space[3]};
  align-items: center;
  justify-content: flex-end;
  padding-top: ${theme.space[4]};
  border-top: 1px solid ${theme.colors.hairline};
`;

export const StepBone = styled(Bone)`
  width: 6rem;
  height: ${theme.sizes.control.md};
  border-radius: ${theme.radii.lg};
`;
