"use client";

import styled from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

/*
 * At least as tall as the sidebar logo row, so the page name lines up with the logo. Items
 * hang from the top: when the actions grow a second row (the filters), the title and the
 * first row stay put and the page below moves down.
 */
export const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  min-height: 3rem;
  gap: ${theme.space[4]} ${theme.space[6]};
  align-items: flex-start;
  justify-content: space-between;
`;

/*
 * Phones and small tablets (the shell's drawer breakpoint): the first row is an app bar. The
 * shell's menu button floats on its left, the title is centered, and the copy-link button
 * mirrors the menu button on the right.
 */
export const Heading = styled.div`
  position: relative;
  display: flex;
  gap: ${theme.space[3]};
  align-items: center;
  min-height: 3rem;

  ${media.below("tablet")} {
    flex: 1 1 100%;
    justify-content: center;
    min-width: 0;
    min-height: 2.5rem;
    padding-inline: 3.25rem;
  }
`;

export const Title = styled.h1`
  color: ${theme.colors.foreground};
  font-family: ${theme.fonts.display};
  font-size: clamp(1.75rem, 1.35rem + 1.1vw, 2.375rem);
  font-weight: ${theme.fontWeights.medium};
  line-height: ${theme.lineHeights.tight};
  letter-spacing: ${theme.letterSpacings.tightest};

  /*
   * One line, cut with an ellipsis if a title is ever too long for the bar. The clipping box
   * gets room above and below the text, or it would also cut accents and descenders ("ã", "g").
   */
  ${media.below("tablet")} {
    min-width: 0;
    padding-block: 0.15em;
    overflow: hidden;
    font-size: ${theme.fontSizes.display};
    line-height: 1.25;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

/* Small raised circle next to the title. */
export const CopyButton = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: ${theme.sizes.control.sm};
  height: ${theme.sizes.control.sm};
  padding: 0;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.circle};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  color: ${theme.colors.textSecondary};
  cursor: pointer;
  transition:
    transform ${theme.motion.base} ease,
    color ${theme.motion.base} ease;

  &:hover {
    transform: translateY(-1px);
  }

  &[data-copied="true"] {
    color: ${theme.colors.income};
  }

  svg {
    width: ${theme.sizes.icon.md};
    height: ${theme.sizes.icon.md};
  }

  ${media.below("tablet")} {
    position: absolute;
    top: 50%;
    right: 0;
    width: ${theme.sizes.control.lg};
    height: ${theme.sizes.control.lg};
    border-radius: ${theme.radii.lg};
    translate: 0 -50%;
  }
`;

/* The view's controls, then the language switcher at the far end of the first row. */
export const Actions = styled.div`
  display: flex;
  flex: 1 1 auto;
  gap: ${theme.space[2]};
  align-items: flex-start;
  justify-content: flex-end;
  min-width: 0;

  /*
   * A view too narrow for the title, the filters and the switcher on one row: the switcher
   * stays at the end of the title row and the filters take the next row (the selectors are
   * doubled to outrank the filters form's own \`flex\`).
   */
  ${media.above("tablet")} {
    @container view (max-width: 60rem) {
      display: contents;

      && > * {
        flex-basis: 100%;
        order: 2;
      }
    }
  }

  /*
   * Phones: the switcher ends the period row. The filters leave it that room on their first
   * row (\`--filters-end-reserve\`), so Filters and Apply below still get the full width.
   */
  ${media.below("phone")} {
    --language-width: 5.5rem;
    --filters-end-reserve: calc(var(--language-width) + ${theme.space[2]});

    position: relative;
    flex-basis: 100%;
  }
`;

/* As tall as the title row, like the filter pills, so all of them line up. */
export const Language = styled.div`
  display: flex;
  flex: none;
  align-items: center;
  min-height: 3rem;

  ${media.above("tablet")} {
    @container view (max-width: 60rem) {
      && {
        flex-basis: auto;
        order: 1;
      }
    }
  }

  ${media.below("phone")} {
    position: absolute;
    top: 0;
    right: 0;
    width: var(--language-width);
    min-height: 0;

    & > form {
      width: 100%;
    }
  }
`;
