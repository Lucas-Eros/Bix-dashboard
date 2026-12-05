"use client";

import styled, { css, keyframes } from "styled-components";
import { ChevronDownIcon, FunnelIcon } from "@/components/ui/icons";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

/*
 * Right of the page title: one row of pills (period, Filters, Apply) and, when the Filters
 * button is on, a second row with the accounts, industries and states.
 */
export const FiltersForm = styled.form`
  position: relative;
  display: grid;
  flex: 1 1 auto;
  gap: ${theme.space[2]};
  justify-items: end;
  min-width: 0;

  ${media.below("phone")} {
    justify-items: stretch;
    width: 100%;
  }
`;

const row = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: flex-end;

  ${media.below("phone")} {
    justify-content: flex-start;
  }
`;

/* As tall as the title row, so the pills line up with the page name. */
export const Bar = styled.div`
  ${row}
  min-height: 3rem;

  /* The period row ends with whatever the page header puts there (the language switcher). */
  ${media.below("phone")} {
    & > :first-child {
      margin-inline-end: var(--filters-end-reserve, 0px);
    }
  }
`;

const reveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(-0.25rem);
  }
`;

/*
 * The second row takes whatever width the header has left and wraps inside it. Its own width
 * never counts (inline-size containment), so opening it cannot push the first row of pills
 * under the title: only the page below moves down.
 */
export const Panel = styled.div`
  ${row}
  justify-self: stretch;
  contain: inline-size;
  animation: ${reveal} 180ms ease;

  /* \`display: flex\` would otherwise override the hidden attribute. */
  &[hidden] {
    display: none;
  }
`;

const pillButton = css`
  display: inline-flex;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: center;
  border-radius: ${theme.radii.pill};
  font-weight: ${theme.fontWeights.medium};
  white-space: nowrap;
  cursor: pointer;
  transition:
    transform ${theme.motion.base} ease,
    border-color ${theme.motion.base} ease,
    opacity ${theme.motion.base} ease;
`;

const lift = css`
  transform: translateY(-1px);
`;

export const Toggle = styled.button`
  ${pillButton}
  height: ${theme.sizes.control.xl};
  padding: 0 0.875rem 0 1rem;
  border: 1px solid ${theme.colors.hairline};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  font-size: ${theme.fontSizes.md};

  &:hover {
    border-color: ${theme.colors.borderStrong};
  }

  &[aria-expanded="true"] {
    border-color: ${theme.colors.accentBorder};
    background: ${theme.colors.accentTint};
  }

  &:hover {
    ${lift}
  }

  ${media.below("phone")} {
    flex: 1;
  }
`;

export const ToggleIcon = styled(FunnelIcon)`
  width: ${theme.sizes.icon.lg};
  height: ${theme.sizes.icon.lg};
  color: ${theme.colors.textSoft};
`;

export const ToggleChevron = styled(ChevronDownIcon)`
  width: ${theme.sizes.icon.sm};
  height: ${theme.sizes.icon.sm};
  color: ${theme.colors.textSoft};
  transition: transform ${theme.motion.base} ease;

  ${Toggle}[aria-expanded="true"] & {
    transform: rotate(180deg);
  }
`;

/* Number of selected accounts, industries and states, visible while the row is folded. */
export const Badge = styled.span`
  display: grid;
  place-items: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.375rem;
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.accent};
  color: ${theme.colors.onInk};
  font-size: ${theme.fontSizes.xxs};
  font-weight: ${theme.fontWeights.semibold};
  font-variant-numeric: tabular-nums;
`;

export const ApplyButton = styled.button`
  ${pillButton}
  position: relative;
  height: ${theme.sizes.control.xl};
  padding: 0 1.375rem;
  border: 0;
  background: ${theme.gradients.ink};
  box-shadow: ${theme.shadows.ink};
  color: ${theme.colors.onInk};
  font-size: ${theme.fontSizes.md};

  &:hover:not(:disabled) {
    ${lift}
  }

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }

  ${media.below("phone")} {
    flex: 1;
  }
`;

/* "Apply" and "Applying…" share one cell, so the button keeps its width while it works. */
export const ApplyLabel = styled.span`
  display: grid;
  justify-items: center;

  & > * {
    grid-area: 1 / 1;
  }

  & > [data-shown="false"] {
    visibility: hidden;
  }
`;

/*
 * Gold dot on Apply: the form holds changes the dashboard does not show yet. It sits in the
 * button's padding, so showing it moves nothing.
 */
export const DirtyDot = styled.span`
  position: absolute;
  top: 50%;
  right: 0.5rem;
  translate: 0 -50%;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${theme.radii.circle};
  background: ${theme.colors.activityPeak};
  box-shadow: 0 0 0 3px rgb(196 166 106 / 0.25);
`;

export const ClearButton = styled.button`
  ${pillButton}
  height: ${theme.sizes.control.lg};
  padding: 0 1rem;
  border: 1px solid ${theme.colors.hairline};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  font-size: ${theme.fontSizes.sm};

  &:hover:not(:disabled) {
    ${lift}
  }

  /* Nothing to clear (or the form is on its way). */
  &:disabled {
    box-shadow: none;
    color: ${theme.colors.subtle};
    opacity: 0.55;
    cursor: not-allowed;
  }

  ${media.below("phone")} {
    flex: 1 1 100%;
  }
`;
