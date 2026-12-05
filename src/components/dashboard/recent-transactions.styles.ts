"use client";

import styled from "styled-components";
import { theme } from "@/styles/theme";

export const List = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 26rem), 1fr));
  gap: 0 ${theme.space[8]};
  list-style: none;
`;

export const Item = styled.li`
  display: flex;
  gap: ${theme.space[3]};
  align-items: center;
  min-width: 0;
  padding: ${theme.space[3]} 0;
  border-top: 1px solid ${theme.colors.hairline};
`;

/* Round marker with an arrow: in for income, out for expenses. */
export const TypeIcon = styled.span.attrs({ "aria-hidden": true })`
  display: grid;
  flex: none;
  place-items: center;
  width: ${theme.sizes.control.lg};
  height: ${theme.sizes.control.lg};
  border-radius: ${theme.radii.circle};

  svg {
    width: ${theme.sizes.icon.lg};
    height: ${theme.sizes.icon.lg};
  }

  &[data-type="deposit"] {
    background: ${theme.colors.incomeSoft};
    color: ${theme.colors.positive};
  }

  &[data-type="withdraw"] {
    background: ${theme.colors.expenseSoft};
    color: ${theme.colors.expenseInk};
  }
`;

export const Main = styled.div`
  flex: 1;
  min-width: 0;
`;

export const Account = styled.p`
  overflow: hidden;
  font-size: ${theme.fontSizes.base};
  font-weight: ${theme.fontWeights.medium};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Meta = styled.p`
  overflow: hidden;
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xs};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Figures = styled.div`
  display: grid;
  gap: 0.125rem;
  justify-items: end;
  white-space: nowrap;
`;

export const Amount = styled.p`
  font-size: ${theme.fontSizes.base};
  font-weight: ${theme.fontWeights.medium};
  font-variant-numeric: tabular-nums;

  &[data-type="deposit"] {
    color: ${theme.colors.positive};
  }

  &[data-type="withdraw"] {
    color: ${theme.colors.negative};
  }
`;

export const Status = styled.p`
  padding: 0.0625rem 0.5rem;
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.fill};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.xxs};

  &[data-status="pending"] {
    background: ${theme.colors.warningSoft};
    color: ${theme.colors.warning};
  }
`;
