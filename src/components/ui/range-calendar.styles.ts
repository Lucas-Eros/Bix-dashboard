"use client";

import styled from "styled-components";
import { theme } from "@/styles/theme";

export const Calendar = styled.div`
  display: grid;
  gap: ${theme.space[2]};
`;

export const Header = styled.div`
  display: flex;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: space-between;
`;

export const Title = styled.p`
  font-size: ${theme.fontSizes.md};
  font-weight: ${theme.fontWeights.semibold};

  /* "novembro de 2023" → "Novembro de 2023"; capitalize would also raise "de". */
  &::first-letter {
    text-transform: uppercase;
  }
`;

export const MonthButton = styled.button`
  display: grid;
  place-items: center;
  width: ${theme.sizes.control.sm};
  height: ${theme.sizes.control.sm};
  padding: 0;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.circle};
  background: ${theme.colors.background};
  color: ${theme.colors.textSecondary};
  cursor: pointer;
  transition: background-color ${theme.motion.base} ease;

  &:hover:not(:disabled) {
    background: ${theme.colors.fillHover};
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  svg {
    width: ${theme.sizes.icon.md};
    height: ${theme.sizes.icon.md};
  }
`;

/* Cells touch, so the band of the range runs from start to end without gaps. */
export const Grid = styled.table`
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  th {
    height: ${theme.sizes.control.sm};
    color: ${theme.colors.subtle};
    font-size: ${theme.fontSizes.xxs};
    font-weight: ${theme.fontWeights.medium};
    text-transform: uppercase;
  }

  td {
    height: ${theme.sizes.control.md};
    padding: 0.125rem 0;
  }

  /* The band only covers the content box, as tall as the day circles. */
  td[data-range="within"] {
    background: ${theme.colors.accentSoft};
    background-clip: content-box;
  }

  td[data-range="start"] {
    background: linear-gradient(to right, transparent 50%, ${theme.colors.accentSoft} 50%);
    background-clip: content-box;
  }

  td[data-range="end"] {
    background: linear-gradient(to left, transparent 50%, ${theme.colors.accentSoft} 50%);
    background-clip: content-box;
  }

  /* While the end is still being picked, the band is a lighter preview. */
  &[data-picking="true"] td[data-range] {
    ${theme.vars.colors.accentSoft}: ${theme.colors.fill};
  }
`;

export const Day = styled.button`
  display: grid;
  place-items: center;
  width: ${theme.sizes.control.sm};
  height: ${theme.sizes.control.sm};
  margin: 0 auto;
  padding: 0;
  border: 0;
  border-radius: ${theme.radii.circle};
  background: transparent;
  font-size: ${theme.fontSizes.sm};
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color ${theme.motion.fast} ease;

  &:hover:not(:disabled) {
    background: ${theme.colors.fill};
  }

  &:disabled {
    color: ${theme.colors.subtle};
    opacity: 0.45;
    cursor: default;
  }

  td[data-range="start"] &,
  td[data-range="end"] &,
  td[data-range="single"] & {
    background: ${theme.colors.accent};
    color: ${theme.colors.onInk};
    font-weight: ${theme.fontWeights.semibold};
  }
`;

export const Hint = styled.p`
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.xs};
`;
