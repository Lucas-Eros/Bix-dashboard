"use client";

import styled, { css } from "styled-components";
import { theme } from "@/styles/theme";

export const Scroll = styled.div`
  overflow-x: auto;
  margin: calc(-1 * ${theme.space[2]}) calc(-1 * ${theme.space[2]}) 0;
  padding: 0 ${theme.space[2]};
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${theme.fontSizes.md};

  th {
    padding: 0 ${theme.space[3]} ${theme.space[3]};
    border-bottom: 1px solid ${theme.colors.hairline};
    color: ${theme.colors.subtle};
    font-size: ${theme.fontSizes.xs};
    font-weight: ${theme.fontWeights.medium};
    text-align: left;
    white-space: nowrap;
  }

  td {
    padding: 0.8125rem ${theme.space[3]};
    border-bottom: 1px solid ${theme.colors.hairline};
    text-align: left;
    white-space: nowrap;
  }

  tbody tr {
    transition: background-color ${theme.motion.fast} ease;
  }

  tbody tr:hover {
    background: ${theme.colors.fillHover};
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  td[data-type="deposit"] {
    color: ${theme.colors.positive};
  }

  td[data-type="withdraw"] {
    color: ${theme.colors.negative};
  }
`;

export const Caption = styled.caption`
  padding-bottom: ${theme.space[4]};
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.sm};
  text-align: left;
`;

export const DateCell = styled.td`
  color: ${theme.colors.muted};
  font-variant-numeric: tabular-nums;
`;

export const AccountCell = styled.td`
  font-weight: ${theme.fontWeights.medium};
`;

const numeric = css`
  text-align: right !important;
  font-variant-numeric: tabular-nums;
  font-weight: ${theme.fontWeights.medium};
`;

export const NumericHeader = styled.th`
  ${numeric}
`;

export const NumericCell = styled.td`
  ${numeric}
`;

export const TypeLabel = styled.span`
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;

  svg {
    width: ${theme.sizes.icon.xxl};
    height: ${theme.sizes.icon.xxl};
    padding: 0.3125rem;
    border-radius: ${theme.radii.circle};
  }

  &[data-type="deposit"] svg {
    background: ${theme.colors.incomeSoft};
    color: ${theme.colors.positive};
  }

  &[data-type="withdraw"] svg {
    background: ${theme.colors.expenseSoft};
    color: ${theme.colors.expenseInk};
  }
`;

export const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.125rem 0.625rem;
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.fill};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.xs};
  font-weight: ${theme.fontWeights.medium};

  &[data-status="pending"] {
    background: ${theme.colors.warningSoft};
    color: ${theme.colors.warning};
  }
`;

export const Empty = styled.p`
  padding: ${theme.space[8]} 0;
  color: ${theme.colors.muted};
  text-align: center;
`;
