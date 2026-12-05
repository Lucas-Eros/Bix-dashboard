"use client";

import Link from "next/link";
import styled, { css } from "styled-components";
import { theme } from "@/styles/theme";

/** The pale rounded surface every signed-in card is made of. */
export const cardSurface = css`
  display: flex;
  flex-direction: column;
  gap: ${theme.space[5]};
  min-width: 0;
  padding: ${theme.space[6]};
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.card};
  background: ${theme.colors.card};
  box-shadow:
    inset 0 1px 0 ${theme.overlays.highlight},
    ${theme.shadows.card};
`;

/** A raised element lifts by a pixel under the pointer. */
export const liftOnHover = css`
  transition: transform ${theme.motion.base} ease;

  &:hover {
    transform: translateY(-1px);
  }
`;

export const CardSurface = styled.section`
  ${cardSurface}
`;

export const CardHeader = styled.header`
  display: flex;
  gap: ${theme.space[3]};
  align-items: center;
  justify-content: space-between;
  min-height: 2.25rem;
`;

export const CardTitle = styled.h2`
  font-size: ${theme.fontSizes.xl};
  font-weight: ${theme.fontWeights.medium};
  line-height: ${theme.lineHeights.snug};
  letter-spacing: ${theme.letterSpacings.tight};
`;

/** Raised pill used for card actions with text, such as "See all transactions". */
export const CardPillLink = styled(Link)`
  display: inline-flex;
  flex: none;
  gap: ${theme.space[2]};
  align-items: center;
  height: ${theme.sizes.control.md};
  padding: 0 0.875rem 0 1rem;
  border: 1px solid ${theme.colors.hairline};
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.background};
  box-shadow: ${theme.shadows.raised};
  color: ${theme.colors.textSecondary};
  font-size: ${theme.fontSizes.sm};
  font-weight: ${theme.fontWeights.medium};
  text-decoration: none;
  white-space: nowrap;
  ${liftOnHover}

  svg {
    width: ${theme.sizes.icon.md};
    height: ${theme.sizes.icon.md};
  }
`;

/** Centered message in place of a card's content, such as "No data for these filters". */
export const CardEmpty = styled.p`
  display: grid;
  flex: 1;
  place-items: center;
  min-height: 8rem;
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.md};
  text-align: center;
`;
