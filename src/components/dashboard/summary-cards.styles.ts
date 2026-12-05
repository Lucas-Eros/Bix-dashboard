"use client";

import styled from "styled-components";
import { CardSurface } from "@/components/ui/card.styles";
import { BulbIcon } from "@/components/ui/icons";
import { theme } from "@/styles/theme";

/* Balance card ("Gross Volume" in the reference): big figure, hairline, then striped bars. */
export const BalanceCard = styled(CardSurface)`
  container-type: inline-size;
`;

export const Metrics = styled.ul`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${theme.space[5]};
  list-style: none;
`;

export const Hero = styled.li`
  display: grid;
  gap: ${theme.space[2]};
  padding-bottom: ${theme.space[5]};
  border-bottom: 1px solid ${theme.colors.hairline};
`;

export const HeroLabel = styled.h3`
  margin-bottom: ${theme.space[4]};
  font-size: ${theme.fontSizes.xl};
  font-weight: ${theme.fontWeights.medium};
  line-height: ${theme.lineHeights.snug};
  letter-spacing: ${theme.letterSpacings.tight};
`;

export const HeroValue = styled.p`
  overflow: hidden;
  font-family: ${theme.fonts.display};
  /* Scales with the card, so long negative balances still fit on one line. */
  font-size: clamp(2rem, 14cqi, 3.75rem);
  font-weight: ${theme.fontWeights.regular};
  line-height: ${theme.lineHeights.none};
  letter-spacing: -0.04em;
  white-space: nowrap;
`;

export const Row = styled.li`
  display: grid;
  gap: ${theme.space[2]};
`;

export const RowHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[1]} ${theme.space[3]};
  align-items: baseline;
  justify-content: space-between;
`;

export const RowLabel = styled.h3`
  color: ${theme.colors.textSoft};
  font-size: ${theme.fontSizes.base};
  font-weight: ${theme.fontWeights.regular};
`;

export const RowValue = styled.p`
  font-size: ${theme.fontSizes.md};
  font-weight: ${theme.fontWeights.medium};
  font-variant-numeric: tabular-nums;
`;

export const Track = styled.span.attrs({ "aria-hidden": true })`
  display: block;
  height: 0.75rem;
  overflow: hidden;
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.fill};
`;

/** Striped bar in the row's tone: green for income, rust for expenses, ink for the rest. */
export const Fill = styled.span`
  --tone: ${theme.colors.accent};
  --tone-light: ${theme.colors.accentLight};

  display: block;
  height: 100%;
  border-radius: inherit;
  background: repeating-linear-gradient(-45deg, var(--tone) 0 3px, var(--tone-light) 3px 6px);

  ${Row}[data-metric="income"] & {
    --tone: ${theme.colors.income};
    --tone-light: ${theme.colors.incomeLight};
  }

  ${Row}[data-metric="expenses"] & {
    --tone: ${theme.colors.expense};
    --tone-light: ${theme.colors.expenseLight};
  }
`;

export const Count = styled.p`
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xs};
`;

/* Insights: grainy forest-and-gold gradient with a glass badge and a big light figure. */
export const InsightsCard = styled.section`
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: ${theme.space[6]};
  justify-content: space-between;
  min-width: 0;
  min-height: 15rem;
  padding: ${theme.space[6]};
  overflow: hidden;
  border-radius: ${theme.radii.card};
  background: ${theme.gradients.insights};
  box-shadow: ${theme.shadows.card};
  color: ${theme.colors.onInsights};

  /* Film grain over the gradient. */
  &::before {
    content: "";
    position: absolute;
    z-index: ${theme.zIndices.behind};
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    mix-blend-mode: soft-light;
    opacity: 0.7;
    pointer-events: none;
  }
`;

export const InsightsBadge = styled.h2`
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  align-self: flex-start;
  padding: 0.375rem 0.75rem;
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: ${theme.radii.md};
  background: rgb(255 255 255 / 0.18);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25);
  backdrop-filter: blur(6px);
  font-size: ${theme.fontSizes.sm};
  font-weight: ${theme.fontWeights.medium};
`;

export const InsightsIcon = styled(BulbIcon)`
  width: ${theme.sizes.icon.sm};
  height: ${theme.sizes.icon.sm};
`;

export const InsightValue = styled.p`
  font-family: ${theme.fonts.display};
  font-size: clamp(4rem, 3rem + 3vw, 5.5rem);
  font-weight: ${theme.fontWeights.light};
  line-height: 0.95;
  letter-spacing: -0.05em;
  text-shadow: 0 2px 18px rgb(0 0 0 / 0.12);
`;

export const InsightText = styled.p`
  max-width: 17rem;
  margin-top: ${theme.space[2]};
  font-size: ${theme.fontSizes.md};
  line-height: ${theme.lineHeights.relaxed};
  opacity: 0.9;
`;
