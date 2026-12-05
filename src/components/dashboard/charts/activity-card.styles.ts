"use client";

import styled from "styled-components";
import { theme } from "@/styles/theme";

export const Body = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${theme.space[5]};
  justify-content: space-between;
`;

export const Matrix = styled.ol`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: ${theme.space[1]};
  max-width: 20rem;
  width: 100%;
  margin: 0 auto;
  padding-top: 2.25rem;
  list-style: none;
`;

/* One day of the week; the busiest one carries `data-peak`. */
export const Column = styled.li`
  position: relative;
  display: grid;
  gap: ${theme.space[2]};
  justify-items: center;
`;

export const Dots = styled.span`
  display: flex;
  flex-direction: column-reverse;
  gap: 0.3125rem;
`;

export const Dot = styled.span`
  width: 0.625rem;
  height: 0.625rem;
  border-radius: ${theme.radii.circle};
  background: ${theme.colors.fill};

  &[data-lit="true"] {
    background: ${theme.colors.activityLit};
  }

  ${Column}[data-peak="true"] &[data-lit="true"] {
    background: ${theme.colors.activityPeak};
  }
`;

export const Day = styled.span`
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xxs};
  line-height: ${theme.lineHeights.none};

  ${Column}[data-peak="true"] & {
    color: ${theme.colors.foreground};
    font-weight: ${theme.fontWeights.semibold};
  }
`;

/* White pill above the busiest column ("Peak: Wed" in the reference). */
export const Peak = styled.span`
  position: absolute;
  bottom: calc(100% + ${theme.space[2]});
  left: 50%;
  padding: ${theme.space[1]} 0.625rem;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  font-size: ${theme.fontSizes.xs};
  white-space: nowrap;
  transform: translateX(-50%);
`;

export const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[3]} ${theme.space[4]};
  align-items: flex-end;
  justify-content: space-between;
`;

export const Total = styled.p`
  display: grid;
  gap: ${theme.space[1]};
`;

export const Busiest = styled(Total)`
  margin-left: auto;
  text-align: right;
`;

export const Figure = styled.span`
  font-family: ${theme.fonts.display};
  font-size: clamp(2.25rem, 1.8rem + 1.2vw, 2.75rem);
  font-weight: ${theme.fontWeights.regular};
  line-height: ${theme.lineHeights.none};
  letter-spacing: ${theme.letterSpacings.tightest};
`;

export const Caption = styled.span`
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.sm};
`;

export const BusiestDay = styled.span`
  font-size: ${theme.fontSizes.lg};
  font-weight: ${theme.fontWeights.medium};
  letter-spacing: -0.01em;
`;
