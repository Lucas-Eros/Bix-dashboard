/**
 * Design tokens of the Dogfolio palette: forest green #123f2d (primary), muted sage #d8d4b2
 * (page), warm ivory #f8f7f1 (cards), soft gold #c4a66a (highlights), charcoal #242720 (text)
 * and soft gray #e9e8dd (dividers). Text tokens keep at least 4.5:1 on the sage page.
 *
 * This object is the single source of truth: `theme.ts` turns every leaf into a CSS custom
 * property, so components never hardcode a color, a size or a duration.
 */
export const tokens = {
  colors: {
    background: "#fdfcf7",
    surface: "#efede3",
    foreground: "#242720",
    textSecondary: "#363a31",
    textSoft: "#464a3f",
    muted: "#585c4f",
    subtle: "#6b6e60",
    border: "#e9e8dd",
    borderStrong: "#b9b495",
    positive: "#2f6f45",
    negative: "#813b21",
    warning: "#7a5c12",
    warningSoft: "#f3ead0",

    /* Signed-in area */
    /** Same beige as the login video, behind the white cards. */
    canvas: "#c2be90",
    page: "#d8d4b2",
    card: "#f8f7f1",
    hairline: "#e9e8dd",
    fill: "#eceadf",
    fillHover: "#f2f0e7",
    accent: "#123f2d",
    accentSoft: "#dce6de",
    accentTint: "#f0f3ec",
    accentBorder: "#a9bca9",
    accentLight: "#7f9c8a",
    income: "#4e925e",
    incomeLight: "#a9cfb2",
    incomeSoft: "#e2ede2",
    expense: "#813b21",
    expenseLight: "#c99a86",
    expenseSoft: "#f2e4da",
    expenseInk: "#813b21",
    balance: "#06658e",
    activityLit: "#e0cfa4",
    activityPeak: "#c4a66a",
    inkButton: "#123f2d",
    onInk: "#f8f7f1",
    onInsights: "#f8f7f1",

    /* Login: a white form panel and a black call to action, apart from the palette. */
    white: "#ffffff",
    black: "#000000",
  },

  /** Translucent layers over any surface. */
  overlays: {
    hover: "rgb(0 0 0 / 0.04)",
    hoverStrong: "rgb(0 0 0 / 0.05)",
    backdrop: "rgb(0 0 0 / 0.25)",
    highlight: "rgb(255 255 255 / 0.9)",
  },

  gradients: {
    ink: "linear-gradient(180deg, #1d5640 0%, #0d3022 100%)",
    insights:
      "radial-gradient(90% 70% at 100% 0%, #d9bd7f 0%, rgb(217 189 127 / 0) 62%), " +
      "radial-gradient(110% 80% at 0% 0%, #2f6a4c 0%, rgb(47 106 76 / 0) 60%), " +
      "radial-gradient(130% 90% at 20% 110%, #0b2c1f 0%, rgb(11 44 31 / 0) 70%), " +
      "linear-gradient(200deg, #b59a5f 0%, #3c6b4f 45%, #123f2d 100%)",
  },

  /**
   * Charts: categorical slots in a fixed order, then the chrome. The slots and the income,
   * expenses and balance trio were checked with a color-vision-deficiency validator against the
   * ivory card (adjacent ΔE ≥ 12, every slot ≥ 3:1), so keep the order.
   */
  chart: {
    series1: "#0a693c",
    series2: "#ad8439",
    series3: "#3a75af",
    series4: "#9d5035",
    series5: "#15959b",
    series6: "#803d65",
    series7: "#67701c",
    others: "#b0ad9a",
    grid: "#e9e8dd",
    tick: "#6b6e60",
    surface: "#f8f7f1",
    stripe: "#fdfcf7",
    cursor: "rgb(18 63 45 / 0.07)",
    cursorLine: "#c9c6ae",
  },

  space: {
    1: "0.25rem",
    2: "0.5rem",
    3: "0.75rem",
    4: "1rem",
    5: "1.25rem",
    6: "1.5rem",
    8: "2rem",
  },

  radii: {
    xs: "0.375rem",
    sm: "0.5rem",
    md: "0.625rem",
    lg: "0.75rem",
    xl: "0.875rem",
    xxl: "1.25rem",
    card: "1.5rem",
    pill: "999px",
    circle: "50%",
  },

  fonts: {
    sans: '"Inter", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    display:
      '"Inter Display", "Inter", "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    /** Brand faces loaded with `next/font` in the root layout. */
    brandTitle: "var(--font-brand-title)",
    brandSlogan: "var(--font-brand-slogan)",
    form: "var(--font-form)",
  },

  fontSizes: {
    xxs: "0.6875rem",
    xs: "0.75rem",
    sm: "0.8125rem",
    md: "0.875rem",
    base: "0.9375rem",
    lg: "1.125rem",
    xl: "1.25rem",
    xxl: "1.375rem",
    display: "1.5rem",
  },

  fontWeights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeights: {
    none: 1,
    tight: 1.1,
    snug: 1.2,
    relaxed: 1.4,
    body: 1.5,
  },

  letterSpacings: {
    tight: "-0.015em",
    tighter: "-0.02em",
    tightest: "-0.03em",
  },

  shadows: {
    card: "0 1px 2px rgb(0 0 0 / 0.03), 0 10px 30px -12px rgb(0 0 0 / 0.08)",
    raised: "0 1px 1px rgb(0 0 0 / 0.04), 0 2px 6px rgb(0 0 0 / 0.06)",
    ink: "inset 0 1px 0 rgb(255 255 255 / 0.18), 0 1px 2px rgb(0 0 0 / 0.3), 0 6px 14px -4px rgb(0 0 0 / 0.35)",
    popover: "0 12px 32px -8px rgb(0 0 0 / 0.18), 0 2px 6px rgb(0 0 0 / 0.06)",
  },

  sizes: {
    /** Heights of pills, inputs and round buttons. */
    control: {
      sm: "2rem",
      md: "2.25rem",
      lg: "2.5rem",
      xl: "2.75rem",
    },
    icon: {
      xs: "0.75rem",
      sm: "0.875rem",
      md: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      xxl: "1.5rem",
    },
    sidebar: "15.5rem",
    sidebarCollapsed: "5rem",
  },

  zIndices: {
    behind: -1,
    raised: 2,
    overlay: 3,
    sidebar: 5,
    dropdown: 10,
    popover: 20,
    backdrop: 30,
    drawer: 40,
  },

  motion: {
    fast: "120ms",
    base: "150ms",
    slow: "250ms",
    sidebar: "300ms",
    emphasized: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
} as const;

export type Tokens = typeof tokens;
