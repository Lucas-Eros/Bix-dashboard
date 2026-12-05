/**
 * Named slots of the overview grid. The sections tag their cards with these (`data-area`) and
 * the board places them, so a card and its skeleton always land in the same spot. A plain
 * module, so both the server page and the client styles can read it.
 */
export const OVERVIEW_AREAS = {
  volume: "volume",
  balance: "balance",
  trend: "trend",
  activity: "activity",
  insights: "insights",
  recent: "recent",
} as const;

export const CHART_AREAS = {
  volume: OVERVIEW_AREAS.volume,
  trend: OVERVIEW_AREAS.trend,
  activity: OVERVIEW_AREAS.activity,
};

export const SUMMARY_AREAS = {
  balance: OVERVIEW_AREAS.balance,
  insights: OVERVIEW_AREAS.insights,
};
