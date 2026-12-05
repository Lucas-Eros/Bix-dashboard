"use client";

import styled from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

const drawerSlide = `${theme.motion.slow} ${theme.motion.emphasized}`;

/* Sidebar and view share the light gray page: no frame around either. */
export const Shell = styled.div`
  display: grid;
  grid-template-columns: ${theme.sizes.sidebar} minmax(0, 1fr);
  min-height: 100dvh;
  background: ${theme.colors.page};
  transition: grid-template-columns ${theme.motion.sidebar} ${theme.motion.emphasized};

  &[data-collapsed="true"] {
    grid-template-columns: ${theme.sizes.sidebarCollapsed} minmax(0, 1fr);
  }

  ${media.below("tablet")} {
    &,
    &[data-collapsed="true"] {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  ${media.reducedMotion} {
    transition: none;
  }
`;

/* Stays in view while the page scrolls. Clipped while expanding, so labels never spill over. */
export const SidebarSlot = styled.aside`
  position: sticky;
  z-index: ${theme.zIndices.sidebar};
  top: 0;
  height: 100dvh;
  overflow: hidden;

  /* Focused only by script when the drawer opens; its links carry the visible focus. */
  &:focus {
    outline: none;
  }

  /* The rail shows its names as tooltips beside the icons, outside its own width. */
  ${Shell}[data-collapsed="true"] & {
    overflow: visible;
  }

  /* A drawer from the left, hidden (and out of the tab order) until the menu opens it. */
  ${media.below("tablet")} {
    &,
    ${Shell}[data-collapsed="true"] & {
      position: fixed;
      z-index: ${theme.zIndices.drawer};
      inset: 0 auto 0 0;
      width: min(17rem, 85vw);
      overflow-y: auto;
      background: ${theme.colors.page};
      box-shadow: 0 0 40px rgb(0 0 0 / 0.18);
      visibility: hidden;
      transform: translateX(-100%);
      transition:
        transform ${drawerSlide},
        visibility 0s linear ${theme.motion.slow};
    }

    ${Shell}[data-sidebar-open="true"] & {
      visibility: visible;
      transform: none;
      transition: transform ${drawerSlide};
    }
  }

  ${media.reducedMotion} {
    transition: none;
  }
`;

export const Backdrop = styled.div`
  display: none;

  ${media.below("tablet")} {
    ${Shell}[data-sidebar-open="true"] & {
      position: fixed;
      z-index: ${theme.zIndices.backdrop};
      inset: 0;
      display: block;
      background: ${theme.overlays.backdrop};
    }
  }
`;

export const Content = styled.div`
  min-width: 0;

  ${media.below("tablet")} {
    position: relative;
  }
`;

/*
 * The menu button sits in the corner, on the first row of the view: the page header centers
 * its title on that row (see page-header.styles.ts, same breakpoint).
 */
export const MobileBar = styled.div`
  display: none;

  ${media.below("tablet")} {
    position: absolute;
    z-index: ${theme.zIndices.raised};
    top: ${theme.space[4]};
    left: ${theme.space[4]};
    display: flex;
  }
`;

export const MenuButton = styled.button`
  ${media.below("tablet")} {
    display: grid;
    place-items: center;
    width: ${theme.sizes.control.lg};
    height: ${theme.sizes.control.lg};
    padding: 0;
    border: 1px solid ${theme.colors.hairline};
    border-radius: ${theme.radii.lg};
    background: ${theme.colors.background};
    box-shadow: ${theme.shadows.raised};
    cursor: pointer;

    svg {
      width: ${theme.sizes.icon.xl};
      height: ${theme.sizes.icon.xl};
    }
  }
`;

/* The view column; the page header lays itself out by its width (\`@container view\`). */
export const Main = styled.main`
  container: view / inline-size;
  display: grid;
  gap: ${theme.space[6]};
  align-content: start;
  max-width: 100rem;
  padding: 1.75rem 2.25rem 2.5rem 1.25rem;

  /* Grid items default to \`min-width: auto\`; without this a wide table stretches the page. */
  & > * {
    min-width: 0;
  }

  ${media.below("tablet")} {
    gap: ${theme.space[4]};
    padding: ${theme.space[4]};
  }
`;
