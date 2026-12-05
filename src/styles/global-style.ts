"use client";

import { createGlobalStyle } from "styled-components";
import { theme } from "./theme";

/** Reset and base element styles. The theme variables come from `theme.GlobalStyle`. */
export const GlobalStyle = createGlobalStyle`
  /* The app is light only, whatever the system color scheme. */
  html {
    color-scheme: light;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html,
  body {
    min-height: 100%;
  }

  body {
    font-family: ${theme.fonts.sans};
    color: ${theme.colors.foreground};
    background: ${theme.colors.canvas};
    line-height: ${theme.lineHeights.body};
    -webkit-font-smoothing: antialiased;
  }

  a {
    color: inherit;
  }

  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }

  :focus-visible {
    outline: 2px solid ${theme.colors.accent};
    outline-offset: 2px;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
`;
