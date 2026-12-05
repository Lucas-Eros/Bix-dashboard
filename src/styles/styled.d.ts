import "styled-components";
import type { Tokens } from "./tokens";

declare module "styled-components" {
  /** `props.theme` holds the raw token values given to `ThemeProvider`. */
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Tokens {}
}
