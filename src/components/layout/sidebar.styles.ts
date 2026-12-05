"use client";

import styled, { css } from "styled-components";
import { LogoutButton } from "@/components/auth/logout-button";
import {
  ChevronDownIcon,
  DashboardIcon,
  LogoutIcon,
  OverviewIcon,
  TransactionsIcon,
} from "@/components/ui/icons";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";
import { NavLink } from "./nav-link";
import { SidebarCollapseButton } from "./sidebar-state";

/** The shell marks the icon rail with this attribute (wide screens only). */
const collapsed = '[data-collapsed="true"]';

const hoverColors = css`
  transition:
    background-color ${theme.motion.base} ease,
    color ${theme.motion.base} ease;
`;

/*
 * The left padding is the same in both widths (1rem), so collapsing only changes what is shown
 * and the icons never jump sideways.
 */
export const SidebarRoot = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  height: 100%;
  padding: 1.75rem 1rem 1.5rem;
`;

export const Top = styled.div`
  display: flex;
  gap: ${theme.space[2]};
  align-items: center;
  justify-content: space-between;
  min-height: 3rem;

  ${media.above("tablet")} {
    ${collapsed} & {
      flex-direction: column;
      gap: ${theme.space[4]};
    }
  }
`;

export const Brand = styled.p`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  font-family: ${theme.fonts.brandTitle}, ${theme.fonts.display};
  font-size: ${theme.fontSizes.display};
  line-height: ${theme.lineHeights.none};
  white-space: nowrap;
`;

export const Logo = styled.img`
  flex: none;
  width: 3rem;
  height: 3rem;
  border-radius: ${theme.radii.circle};
  /* The PNG has transparent margins around the round logo; cover crops them. */
  object-fit: cover;
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 0.06),
    ${theme.shadows.raised};
`;

export const BrandName = styled.span`
  ${media.above("tablet")} {
    ${collapsed} & {
      display: none;
    }
  }
`;

export const CollapseButton = styled(SidebarCollapseButton)`
  display: grid;
  flex: none;
  place-items: center;
  width: ${theme.sizes.control.sm};
  height: ${theme.sizes.control.sm};
  padding: 0;
  border: 0;
  border-radius: ${theme.radii.md};
  background: transparent;
  color: ${theme.colors.muted};
  cursor: pointer;
  ${hoverColors}

  &:hover {
    background: ${theme.overlays.hoverStrong};
    color: ${theme.colors.foreground};
  }

  svg {
    width: ${theme.sizes.icon.xl};
    height: ${theme.sizes.icon.xl};
  }

  /* The drawer on small screens is always the full sidebar. */
  ${media.below("tablet")} {
    display: none;
  }
`;

export const Nav = styled.nav`
  flex: 1;
  min-height: 0;
`;

export const List = styled.ul`
  display: grid;
  /* \`minmax(0, 1fr)\` keeps the column at the rail's width; \`auto\` would grow to fit the label. */
  grid-template-columns: minmax(0, 1fr);
  gap: 0.375rem;
  list-style: none;
`;

/** The name next to an icon. The rail keeps it for assistive technology only. */
export const Label = styled.span`
  ${media.above("tablet")} {
    ${collapsed} & {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  }
`;

/* Top-level rows: the section header and Logout. */
const item = css`
  display: flex;
  gap: 0.875rem;
  align-items: center;
  width: 100%;
  height: ${theme.sizes.control.xl};
  padding: 0 0.75rem;
  overflow: hidden;
  border: 0;
  border-radius: ${theme.radii.xl};
  background: transparent;
  color: ${theme.colors.textSoft};
  font-size: ${theme.fontSizes.base};
  font-weight: ${theme.fontWeights.medium};
  text-align: left;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  ${hoverColors}

  &:hover {
    background: ${theme.overlays.hover};
    color: ${theme.colors.foreground};
  }
`;

const navIcon = css`
  flex: none;
  width: ${theme.sizes.icon.xxl};
  height: ${theme.sizes.icon.xxl};
`;

export const SectionIcon = styled(DashboardIcon)`
  ${navIcon}
`;

export const Group = styled.li``;

export const GroupToggle = styled.button`
  ${item}

  /* The section that holds the current view reads darker, like "Product" in the reference. */
  ${Group}:has([aria-current="page"]) & {
    color: ${theme.colors.foreground};
  }

  ${media.above("tablet")} {
    ${collapsed} & {
      display: none;
    }
  }
`;

export const GroupChevron = styled(ChevronDownIcon)`
  flex: none;
  width: ${theme.sizes.icon.md};
  height: ${theme.sizes.icon.md};
  margin-left: auto;
  transform: rotate(180deg);
  transition: transform ${theme.motion.base} ease;

  ${Group}[data-open="false"] & {
    transform: none;
  }
`;

/* The views hang from a hairline under the section icon (0.75rem padding + half the icon). */
export const Children = styled.ul`
  display: grid;
  gap: 0.375rem;
  margin: 0.375rem 0 0 1.5rem;
  padding-left: 0.875rem;
  list-style: none;

  ${Group}[data-open="false"] & {
    display: none;
  }

  ${media.above("tablet")} {
    ${collapsed} &,
    ${collapsed} ${Group}[data-open="false"] & {
      display: grid;
      margin: 0;
      padding: 0;
    }
  }
`;

const connector = css`
  content: "";
  position: absolute;
  left: -0.875rem;
`;

export const Child = styled.li`
  position: relative;

  /* Tree connectors: a rule coming down and curving into each view… */
  &::before {
    ${connector}
    top: -0.375rem;
    width: 0.625rem;
    height: calc(50% + 0.375rem);
    border-bottom: 1.5px solid ${theme.colors.borderStrong};
    border-left: 1.5px solid ${theme.colors.borderStrong};
    border-bottom-left-radius: ${theme.radii.md};
  }

  /* …and carrying on past it to the next one. */
  &:not(:last-child)::after {
    ${connector}
    top: 50%;
    bottom: -0.375rem;
    border-left: 1.5px solid ${theme.colors.borderStrong};
  }

  ${media.above("tablet")} {
    ${collapsed} &::before,
    ${collapsed} &::after {
      display: none;
    }
  }
`;

export const ChildLink = styled(NavLink)`
  display: flex;
  gap: 0.875rem;
  align-items: center;
  height: ${theme.sizes.control.xl};
  padding: 0 0.875rem;
  overflow: hidden;
  border-radius: ${theme.radii.xl};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.base};
  font-weight: ${theme.fontWeights.medium};
  text-decoration: none;
  white-space: nowrap;
  ${hoverColors}

  &:not([aria-current="page"]):hover {
    background: ${theme.overlays.hover};
    color: ${theme.colors.foreground};
  }

  /* The current view is a raised pill in the lightest surface. */
  &[aria-current="page"] {
    background: ${theme.colors.background};
    color: ${theme.colors.foreground};
    box-shadow:
      0 1px 2px rgb(0 0 0 / 0.05),
      0 6px 16px -6px rgb(0 0 0 / 0.16);
  }

  ${media.above("tablet")} {
    ${collapsed} & {
      padding: 0 0.75rem;
    }
  }
`;

/* Views have no icon in the tree; the rail shows one instead of the name. */
const childIcon = css`
  display: none;
  flex: none;
  width: ${theme.sizes.icon.xxl};
  height: ${theme.sizes.icon.xxl};

  ${media.above("tablet")} {
    ${collapsed} & {
      display: block;
    }
  }
`;

export const OverviewViewIcon = styled(OverviewIcon)`
  ${childIcon}
`;

export const TransactionsViewIcon = styled(TransactionsIcon)`
  ${childIcon}
`;

export const Footer = styled.div`
  position: relative;
  margin-top: auto;
`;

export const LogoutItem = styled(LogoutButton)`
  ${item}
`;

export const LogoutItemIcon = styled(LogoutIcon)`
  ${navIcon}
`;

/* Collapsed rail: the name shows as a tooltip next to the hovered or focused icon. */
export const Tooltip = styled.span.attrs({ "aria-hidden": true })`
  position: absolute;
  z-index: ${theme.zIndices.overlay};
  top: 50%;
  left: calc(100% + 0.75rem);
  padding: ${theme.space[2]} ${theme.space[3]};
  border-radius: ${theme.radii.md};
  background: ${theme.colors.inkButton};
  color: ${theme.colors.onInk};
  font-size: ${theme.fontSizes.sm};
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translate(-0.25rem, -50%);
  transition:
    opacity ${theme.motion.base} ease,
    transform ${theme.motion.base} ease;

  ${media.above("tablet")} {
    ${collapsed} ${Child}:hover &,
    ${collapsed} ${Child}:focus-within &,
    ${collapsed} ${Footer}:hover &,
    ${collapsed} ${Footer}:focus-within & {
      opacity: 1;
      transform: translate(0, -50%);
    }
  }
`;
