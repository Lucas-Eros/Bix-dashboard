import type { Dictionary } from "../dictionary";

/** Shared texts, in their own module so Client Components can import them alone. */
export const enCommon = {
  loading: "Loading…",
  retry: "Try again",
  errorTitle: "Something went wrong",
  errorDescription: "We couldn't load this content.",
  notFoundTitle: "Page not found",
  notFoundDescription: "The address you requested does not exist.",
  backHome: "Back to home",
  copyLink: "Copy link to this view",
  linkCopied: "Link copied",
} satisfies Dictionary["common"];
