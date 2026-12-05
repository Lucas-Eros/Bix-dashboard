"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from "styled-components";
import { GlobalStyle } from "./global-style";
import { theme } from "./theme";

/**
 * Root of the styling: collects the rules of every styled component rendered on the server and
 * flushes them into the `<head>` (also chunk by chunk while streaming), provides the theme and
 * declares the token variables and the base styles. On the client styled-components takes over.
 */
export function StyleProvider({ children }: { children: ReactNode }) {
  // Only create the stylesheet once per request.
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  const content = (
    <ThemeProvider theme={theme.raw}>
      <theme.GlobalStyle />
      <GlobalStyle />
      {children}
    </ThemeProvider>
  );

  if (typeof window !== "undefined") return content;
  return <StyleSheetManager sheet={sheet.instance}>{content}</StyleSheetManager>;
}
