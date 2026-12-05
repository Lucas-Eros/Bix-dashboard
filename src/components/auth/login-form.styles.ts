"use client";

import styled from "styled-components";
import { theme } from "@/styles/theme";

export const Form = styled.form`
  --field-border: ${theme.colors.foreground};
  --field-height: 3rem;

  display: grid;
  gap: ${theme.space[6]};
  width: 100%;
  text-align: left;
`;

export const Field = styled.label`
  display: grid;
  gap: ${theme.space[1]};

  /* Underline-only fields: no box, just a line under the value. */
  input {
    width: 100%;
    height: ${theme.sizes.control.md};
    padding: 0;
    border: 0;
    border-bottom: 1px solid var(--field-border);
    border-radius: 0;
    background: transparent;
    color: inherit;
  }

  input:focus-visible {
    outline: none;
    border-bottom-width: 2px;
    margin-bottom: -1px;
  }
`;

export const FieldLabel = styled.span`
  font-size: ${theme.fontSizes.md};
  font-weight: ${theme.fontWeights.regular};
`;

export const PasswordField = styled.div`
  position: relative;

  input {
    padding-right: 2.25rem;
  }
`;

export const VisibilityToggle = styled.button`
  position: absolute;
  right: 0;
  bottom: 0.125rem;
  display: grid;
  place-items: center;
  width: ${theme.sizes.control.sm};
  height: ${theme.sizes.control.sm};
  border: 0;
  border-radius: ${theme.radii.pill};
  background: transparent;
  color: ${theme.colors.foreground};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${theme.colors.foreground};
    outline-offset: 1px;
  }
`;

export const Options = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${theme.space[4]};
  font-size: ${theme.fontSizes.sm};
`;

export const Remember = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space[2]};
  cursor: pointer;

  input {
    width: 1rem;
    height: 1rem;
    accent-color: ${theme.colors.foreground};
  }
`;

export const ForgotLink = styled.a`
  color: ${theme.colors.muted};
  text-decoration: none;

  &:hover {
    color: ${theme.colors.foreground};
  }
`;

export const ErrorMessage = styled.p`
  color: ${theme.colors.negative};
  font-size: ${theme.fontSizes.md};
`;

export const Submit = styled.button`
  height: var(--field-height);
  border: 0;
  border-radius: ${theme.radii.lg};
  background: ${theme.colors.black};
  color: ${theme.colors.white};
  font-weight: ${theme.fontWeights.regular};
  cursor: pointer;
  transition: opacity ${theme.motion.base} ease;

  &:hover {
    opacity: 0.85;
  }

  &:focus-visible {
    outline: 2px solid ${theme.colors.black};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`;
