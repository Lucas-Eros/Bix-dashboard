"use client";

import styled from "styled-components";
import { CardSurface } from "@/components/ui/card.styles";
import { theme } from "@/styles/theme";

export const ErrorCard = styled(CardSurface)`
  align-items: center;
  gap: ${theme.space[3]};
  padding: ${theme.space[8]} ${theme.space[6]};
  text-align: center;
`;

export const ErrorTitle = styled.h2`
  font-size: ${theme.fontSizes.xl};
  font-weight: ${theme.fontWeights.medium};
`;

export const ErrorDescription = styled.p`
  color: ${theme.colors.muted};
`;

export const RetryButton = styled.button`
  height: ${theme.sizes.control.lg};
  margin-top: ${theme.space[2]};
  padding: 0 1.125rem;
  border: 0;
  border-radius: ${theme.radii.lg};
  background: ${theme.gradients.ink};
  box-shadow: ${theme.shadows.ink};
  color: ${theme.colors.onInk};
  font-size: ${theme.fontSizes.md};
  font-weight: ${theme.fontWeights.medium};
  cursor: pointer;
`;
