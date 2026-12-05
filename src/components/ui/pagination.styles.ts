"use client";

import Link from "next/link";
import styled, { css } from "styled-components";
import { theme } from "@/styles/theme";

export const PaginationNav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: flex-end;
  padding-top: ${theme.space[4]};
  border-top: 1px solid ${theme.colors.hairline};
`;

const step = css`
  display: inline-flex;
  gap: ${theme.space[1]};
  align-items: center;
  height: ${theme.sizes.control.md};
  padding: 0 0.875rem;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.lg};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  font-size: ${theme.fontSizes.sm};
  font-weight: ${theme.fontWeights.medium};
  text-decoration: none;
  transition: transform ${theme.motion.base} ease;

  svg {
    width: ${theme.sizes.icon.md};
    height: ${theme.sizes.icon.md};
  }
`;

export const StepLink = styled(Link)`
  ${step}

  &:hover {
    transform: translateY(-1px);
  }
`;

/** The previous or next step when there is no such page. */
export const DisabledStep = styled.span.attrs({ "aria-disabled": true })`
  ${step}
  box-shadow: none;
  background: transparent;
  color: ${theme.colors.subtle};
`;

export const Current = styled.span`
  padding: 0 ${theme.space[3]};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.sm};
  font-variant-numeric: tabular-nums;
`;
