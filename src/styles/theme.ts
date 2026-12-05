import { createTheme } from "styled-components";
import { tokens } from "./tokens";

/**
 * The tokens as CSS custom properties. Every leaf reads as `var(--bix-<path>, <value>)`, so the
 * same `theme.colors.accent` works in styled components, in inline styles and in chart SVG
 * attributes, on the server and on the client. `theme.GlobalStyle` declares the variables on
 * `:root` (see `StyleProvider`); the fallback in each `var()` keeps a value even before it does.
 */
export const theme = createTheme(tokens, { prefix: "bix" });
