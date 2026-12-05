"use client";

import styled from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";
import { CalendarIcon, ChevronDownIcon } from "./icons";

/*
 * The panel hangs from the nearest positioned ancestor (the filters form), right-aligned under
 * the whole row of pills, so it opens towards the title and never past the edge of the page.
 */
export const Picker = styled.details`
  position: static;

  /*
   * Small screens: the pill is the first row, so the panel still hangs from the form, right
   * under it, and as wide as the form even when the pill leaves room beside it.
   */
  ${media.below("phone")} {
    flex: 1 1 100%;
  }
`;

/* A raised pill with a small caption over the value: "Period / Nov 1 – 30, 2023". */
export const Trigger = styled.summary`
  display: flex;
  gap: 0.625rem;
  align-items: center;
  height: ${theme.sizes.control.xl};
  padding: 0 0.875rem 0 1rem;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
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

  ${Picker}[data-active="true"] & {
    border-color: ${theme.colors.accentBorder};
    background: ${theme.colors.accentTint};
  }
`;

export const TriggerIcon = styled(CalendarIcon)`
  flex: none;
  width: ${theme.sizes.icon.lg};
  height: ${theme.sizes.icon.lg};
  color: ${theme.colors.textSoft};
`;

export const Text = styled.span`
  display: grid;
  min-width: 0;
  line-height: ${theme.lineHeights.snug};
`;

export const Caption = styled.span`
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xxs};
`;

export const Value = styled.span`
  overflow: hidden;
  font-size: ${theme.fontSizes.sm};
  font-weight: ${theme.fontWeights.medium};
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
`;

export const Chevron = styled(ChevronDownIcon)`
  flex: none;
  width: ${theme.sizes.icon.sm};
  height: ${theme.sizes.icon.sm};
  margin-left: auto;
  color: ${theme.colors.textSoft};
  transition: transform ${theme.motion.base} ease;

  ${Picker}[open] & {
    transform: rotate(180deg);
  }
`;

/* Shortcuts on the left, the fields and the calendar on the right. */
export const Panel = styled.div`
  position: absolute;
  z-index: ${theme.zIndices.popover};
  top: 3.25rem;
  right: 0;
  display: grid;
  grid-template-columns: 10rem 17.5rem;
  gap: ${theme.space[4]};
  max-width: calc(100vw - 2rem);
  padding: ${theme.space[4]};
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.xxl};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.popover};

  /* Small screens: as wide as the row, with the shortcuts as chips above the calendar. */
  ${media.below("phone")} {
    left: 0;
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Side = styled.div`
  display: grid;
  gap: ${theme.space[3]};
  align-content: start;
  padding-right: ${theme.space[4]};
  border-right: 1px solid ${theme.colors.hairline};

  ${media.below("phone")} {
    padding: 0 0 ${theme.space[3]};
    border-right: 0;
    border-bottom: 1px solid ${theme.colors.hairline};
  }
`;

export const Presets = styled.ul`
  display: grid;
  gap: 2px;
  list-style: none;

  ${media.below("phone")} {
    display: flex;
    flex-wrap: wrap;
    gap: ${theme.space[1]};
  }
`;

export const Preset = styled.button`
  width: 100%;
  padding: 0.5rem 0.625rem;
  border: 0;
  border-radius: ${theme.radii.md};
  background: transparent;
  font-size: ${theme.fontSizes.sm};
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color ${theme.motion.fast} ease;

  &:hover {
    background: ${theme.colors.fillHover};
  }

  &[aria-pressed="true"] {
    background: ${theme.colors.accentSoft};
    color: ${theme.colors.accent};
    font-weight: ${theme.fontWeights.semibold};
  }

  ${media.below("phone")} {
    width: auto;
    background: ${theme.colors.fillHover};
  }
`;

export const Note = styled.p`
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.xxs};
  line-height: ${theme.lineHeights.relaxed};
`;

export const Main = styled.div`
  display: grid;
  gap: ${theme.space[3]};
  align-content: start;
`;

export const Fields = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${theme.space[2]};
`;

export const Field = styled.label`
  display: grid;
  gap: 0.125rem;
  min-width: 0;
  color: ${theme.colors.subtle};
  font-size: ${theme.fontSizes.xxs};

  input {
    width: 100%;
    min-width: 0;
    height: ${theme.sizes.control.md};
    padding: 0 0.5rem;
    border: 1px solid ${theme.colors.hairline};
    border-radius: ${theme.radii.md};
    background: ${theme.colors.fillHover};
    color: ${theme.colors.foreground};
    font-size: ${theme.fontSizes.sm};
    font-variant-numeric: tabular-nums;
  }

  input:focus-visible {
    outline: 2px solid ${theme.colors.accent};
    outline-offset: -1px;
    background: ${theme.colors.background};
  }
`;
