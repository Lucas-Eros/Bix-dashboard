"use client";

import styled from "styled-components";
import { theme } from "@/styles/theme";

export const NotFoundMain = styled.main`
  display: grid;
  gap: ${theme.space[4]};
  max-width: 40rem;
  margin: ${theme.space[8]} auto;
  padding: ${theme.space[8]};
  border-radius: ${theme.radii.card};
  background: ${theme.colors.background};
`;
