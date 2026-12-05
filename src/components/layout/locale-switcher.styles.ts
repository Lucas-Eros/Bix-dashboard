"use client";

import styled, { css } from "styled-components";
import { GlobeIcon } from "@/components/ui/icons";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

type Variant = { $compact?: boolean };

/*
 * Compact (dashboard header): one raised pill as tall as the filter pills, a globe and the two
 * language codes. The current language sits on the same green tint as an open Filters button.
 */
export const SwitcherForm = styled.form<Variant>`
  display: flex;
  gap: ${theme.space[1]};

  ${({ $compact }) =>
    $compact &&
    css`
      flex: none;
      gap: 0.125rem;
      align-items: center;
      height: ${theme.sizes.control.xl};
      padding: 0.25rem;
      border: 1px solid ${theme.colors.hairline};
      border-radius: ${theme.radii.pill};
      background: ${theme.colors.background};
      box-shadow: ${theme.shadows.raised};
    `}
`;

export const Globe = styled(GlobeIcon)`
  flex: none;
  width: ${theme.sizes.icon.lg};
  height: ${theme.sizes.icon.lg};
  margin: 0 0.25rem 0 0.5rem;
  color: ${theme.colors.textSoft};

  /* Phones: the codes say enough. */
  ${media.below("phone")} {
    display: none;
  }
`;

export const Option = styled.button<Variant>`
  flex: 1;
  padding: ${theme.space[2]} ${theme.space[3]};
  border: 1px solid ${theme.colors.foreground};
  border-radius: ${theme.radii.lg};
  background: transparent;
  color: inherit;
  cursor: pointer;

  &[aria-pressed="true"] {
    background: ${theme.colors.foreground};
    color: ${theme.colors.background};
    font-weight: ${theme.fontWeights.semibold};
    cursor: default;
  }

  ${({ $compact }) =>
    $compact &&
    css`
      flex: none;
      height: 2.125rem;
      padding: 0 0.75rem;
      border-color: transparent;
      border-radius: ${theme.radii.pill};
      color: ${theme.colors.textSecondary};
      font-size: ${theme.fontSizes.xs};
      font-weight: ${theme.fontWeights.semibold};
      letter-spacing: 0.04em;
      transition:
        background-color ${theme.motion.base} ease,
        color ${theme.motion.base} ease;

      &:hover:not(:disabled) {
        background: ${theme.colors.fill};
        color: ${theme.colors.foreground};
      }

      &[aria-pressed="true"] {
        border-color: ${theme.colors.accentBorder};
        background: ${theme.colors.accentTint};
        color: ${theme.colors.foreground};
      }

      /* Phones: the pill takes the width the header gives it. */
      ${media.below("phone")} {
        flex: 1 1 0;
        padding: 0;
      }
    `}
`;

/** The language name ("Português"); the compact pill shows the code instead. */
export const FullName = styled.span<Variant>`
  ${({ $compact }) =>
    $compact &&
    css`
      display: none;
    `}
`;

export const Code = styled.span<Variant>`
  display: ${({ $compact }) => ($compact ? "inline" : "none")};
`;
