"use client";

import styled from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";
import { ChevronDownIcon } from "./icons";

export const Disclosure = styled.details`
  position: relative;

  /* Small screens: the list opens under the whole filters row, as wide as it. */
  ${media.below("phone")} {
    position: static;
  }
`;

export const Label = styled.span`
  color: ${theme.colors.subtle};
`;

export const Summary = styled.span`
  font-weight: ${theme.fontWeights.medium};

  ${Disclosure}[data-active="true"] & {
    color: ${theme.colors.accent};
  }
`;

/* A raised pill: "Accounts  All ⌄". */
export const Trigger = styled.summary`
  display: flex;
  gap: 0.375rem;
  align-items: center;
  height: ${theme.sizes.control.lg};
  padding: 0 0.75rem 0 0.875rem;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  font-size: ${theme.fontSizes.sm};
  white-space: nowrap;
  cursor: pointer;
  list-style: none;
  transition: border-color ${theme.motion.base} ease;

  &::-webkit-details-marker {
    display: none;
  }

  &:hover {
    border-color: ${theme.colors.borderStrong};
  }

  ${Disclosure}[data-active="true"] & {
    border-color: ${theme.colors.accentBorder};
    background: ${theme.colors.accentTint};
  }
`;

export const Chevron = styled(ChevronDownIcon)`
  width: ${theme.sizes.icon.sm};
  height: ${theme.sizes.icon.sm};
  color: ${theme.colors.textSoft};
  transition: transform ${theme.motion.base} ease;

  ${Disclosure}[open] & {
    transform: rotate(180deg);
  }
`;

export const Panel = styled.div`
  position: absolute;
  z-index: ${theme.zIndices.dropdown};
  top: calc(100% + 0.375rem);
  left: 0;
  display: grid;
  gap: ${theme.space[2]};
  width: max(100%, 16rem);
  max-width: calc(100vw - 2rem);
  max-height: 20rem;
  padding: ${theme.space[2]};
  overflow: auto;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.xl};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.popover};

  ${media.below("phone")} {
    right: 0;
    width: auto;
    max-width: none;
  }
`;

export const Search = styled.input`
  height: ${theme.sizes.control.md};
  padding: 0 ${theme.space[3]};
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.md};
  background: ${theme.colors.fillHover};
  font-size: ${theme.fontSizes.sm};

  &:focus-visible {
    outline: 2px solid ${theme.colors.accent};
    outline-offset: -1px;
    background: ${theme.colors.background};
  }
`;

export const Options = styled.ul`
  display: grid;
  gap: 1px;
  list-style: none;
`;

export const Option = styled.label`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: ${theme.space[2]};
  align-items: center;
  padding: 0.375rem ${theme.space[2]};
  border-radius: ${theme.radii.sm};
  font-size: ${theme.fontSizes.sm};
  cursor: pointer;

  &:hover {
    background: ${theme.colors.fillHover};
  }

  input {
    width: 0.9375rem;
    height: 0.9375rem;
    accent-color: ${theme.colors.inkButton};
  }
`;

export const Count = styled.span`
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xs};
  font-variant-numeric: tabular-nums;
`;

export const Empty = styled.p`
  padding: ${theme.space[2]};
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xs};
  font-variant-numeric: tabular-nums;
`;
