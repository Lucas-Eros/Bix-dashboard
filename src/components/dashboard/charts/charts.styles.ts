"use client";

import styled from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

/* Industry totals above the stacked bars, one column per series with hairline separators. */
export const Stats = styled.ul`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${theme.space[4]} 0;
  list-style: none;

  ${media.below("compact")} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Stat = styled.li`
  display: grid;
  gap: ${theme.space[1]};
  min-width: 0;
  padding: 0 ${theme.space[3]};
  border-left: 1px solid ${theme.colors.hairline};
`;

export const StatLabel = styled.span`
  display: flex;
  gap: 0.375rem;
  align-items: center;
  min-width: 0;
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xs};
`;

export const StatName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const StatValue = styled.span`
  overflow: hidden;
  color: ${theme.colors.textSecondary};
  font-size: ${theme.fontSizes.xxl};
  text-overflow: ellipsis;
  line-height: ${theme.lineHeights.snug};
  letter-spacing: ${theme.letterSpacings.tighter};
  white-space: nowrap;

  ${media.below("compact")} {
    font-size: ${theme.fontSizes.lg};
  }
`;

/* Small square in a series' color; the color comes inline. */
export const Swatch = styled.span`
  flex: none;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 2px;
`;

export const Legend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[2]} ${theme.space[4]};
  margin-top: calc(-1 * ${theme.space[2]});
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.xs};
  list-style: none;

  li {
    display: flex;
    gap: 0.375rem;
    align-items: center;
  }
`;

export const LegendLine = styled.span`
  width: 0.875rem;
  height: 2px;
  border-radius: 1px;
`;

export const Frame = styled.div`
  width: 100%;
  overflow: hidden;

  /* Recharts focuses the SVG on click; drop that outline but keep the keyboard one. */
  .recharts-surface:focus:not(:focus-visible),
  .recharts-wrapper:focus:not(:focus-visible) {
    outline: none;
  }
`;

/* Floating glass pill over the plot. */
export const Tooltip = styled.div`
  min-width: 12rem;
  padding: 0.625rem ${theme.space[3]};
  border: 1px solid ${theme.overlays.highlight};
  border-radius: ${theme.radii.xl};
  background: color-mix(in srgb, ${theme.colors.background} 82%, transparent);
  box-shadow: ${theme.shadows.popover};
  backdrop-filter: blur(10px);
  font-size: ${theme.fontSizes.xs};
`;

export const TooltipTitle = styled.p`
  margin-bottom: 0.375rem;
  font-weight: ${theme.fontWeights.semibold};
`;

export const TooltipRows = styled.ul`
  display: grid;
  gap: ${theme.space[1]};
  list-style: none;

  li {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: ${theme.space[2]};
    align-items: center;
  }
`;

export const TooltipName = styled.span`
  color: ${theme.colors.muted};
`;

export const TooltipValue = styled.span`
  font-variant-numeric: tabular-nums;
  font-weight: ${theme.fontWeights.medium};
  text-align: right;
`;

export const TooltipFooter = styled.p`
  display: flex;
  justify-content: space-between;
  margin-top: 0.375rem;
  padding-top: 0.375rem;
  border-top: 1px solid ${theme.colors.hairline};
  font-weight: ${theme.fontWeights.semibold};
`;
