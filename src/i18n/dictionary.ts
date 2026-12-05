import type { LoginErrorCode } from "@/types/form-state";

/**
 * Plural forms selected through `Intl.PluralRules`. `{count}` is replaced by the number.
 * `zero` is optional: CLDR treats 0 as singular in pt-BR ("0 transação"), which reads oddly.
 */
export type PluralMessage = {
  zero?: string;
  one: string;
  other: string;
};

/**
 * Single contract for every user-facing text. Each locale file must satisfy it,
 * so a missing key fails type checking.
 */
export interface Dictionary {
  metadata: {
    title: string;
    description: string;
  };
  common: {
    loading: string;
    retry: string;
    errorTitle: string;
    errorDescription: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backHome: string;
    copyLink: string;
    linkCopied: string;
  };
  localeSwitcher: {
    label: string;
  };
  brand: {
    name: string;
    slogan: string;
  };
  auth: {
    title: string;
    description: string;
    emailLabel: string;
    passwordLabel: string;
    showPassword: string;
    rememberEmail: string;
    forgotPassword: string;
    submit: string;
    submitting: string;
    demoHint: string;
    errors: Record<LoginErrorCode, string>;
  };
  navigation: {
    label: string;
    section: string;
    overview: string;
    transactions: string;
    logout: string;
    toggleMenu: string;
    toggleSidebar: string;
  };
  dashboard: {
    title: string;
    /** Name of the view, shown as the header title. */
    heading: string;
    description: string;
  };
  filters: {
    title: string;
    period: string;
    from: string;
    to: string;
    accounts: string;
    industries: string;
    states: string;
    allOptions: string;
    selected: PluralMessage;
    search: string;
    noOptions: string;
    apply: string;
    applying: string;
    /** Next to Apply while the form holds changes the dashboard does not show yet. */
    unapplied: string;
    clear: string;
    /** Badge of the Filters button, for screen readers ("2 active filters"). */
    activeFilters: PluralMessage;
    /** Date range button when no dates are set. */
    allTime: string;
    /** Date range with only a start, e.g. "Since {date}". */
    since: string;
    /** Date range with only an end, e.g. "Until {date}". */
    until: string;
    presets: string;
    last7Days: string;
    last30Days: string;
    last90Days: string;
    last12Months: string;
    /** Under the shortcuts: they count back from the dataset's last day ({date}). */
    presetsNote: string;
    previousMonth: string;
    nextMonth: string;
    pickStart: string;
    pickEnd: string;
  };
  summary: {
    title: string;
    income: string;
    expenses: string;
    pending: string;
    balance: string;
    transactions: PluralMessage;
    insights: string;
    incomeShare: string;
  };
  charts: {
    stackedTitle: string;
    stackedDescription: string;
    lineTitle: string;
    lineDescription: string;
    income: string;
    expenses: string;
    balance: string;
    others: string;
    total: string;
    activityTitle: string;
    activityDescription: string;
    activityCaption: string;
    busiestDay: string;
    peak: string;
    transactions: PluralMessage;
    noData: string;
  };
  transactions: {
    title: string;
    /** Name of the view, shown as the header title. */
    heading: string;
    description: string;
    recentTitle: string;
    viewAll: string;
    date: string;
    account: string;
    industry: string;
    state: string;
    type: string;
    amount: string;
    status: string;
    deposit: string;
    withdraw: string;
    pending: string;
    settled: string;
    empty: string;
    total: PluralMessage;
  };
  pagination: {
    label: string;
    previous: string;
    next: string;
    pageOf: string;
  };
}
