/**
 * Layout breakpoints, in px. Media queries can't read CSS custom properties, so these stay
 * plain numbers instead of living in the theme.
 */
export const breakpoints = {
  /** Phones: filters stack and dropdowns span the row. */
  phone: 640,
  /** The login stacks its form under the brand. */
  compact: 700,
  /** The sidebar turns into a drawer. */
  tablet: 768,
  /** The login hides the video panel. */
  login: 899,
  /** The overview grid drops to two columns. */
  desktop: 1180,
} as const;

type Breakpoint = keyof typeof breakpoints;

/** `${media.below("tablet")} { … }` → `@media (max-width: 768px) { … }`. */
export const media = {
  below: (name: Breakpoint) => `@media (max-width: ${breakpoints[name]}px)`,
  above: (name: Breakpoint) => `@media (min-width: ${breakpoints[name] + 1}px)`,
  reducedMotion: "@media (prefers-reduced-motion: reduce)",
} as const;
