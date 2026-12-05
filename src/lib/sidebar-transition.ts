import { tokens } from "@/styles/tokens";

/**
 * The sidebar resizes the page content for this long (the `motion.sidebar` token, which the
 * shell's CSS transition uses too). Heavy children, like the charts, hold their size until it
 * ends and then update once.
 */
export const SIDEBAR_TRANSITION_MS = Number.parseInt(tokens.motion.sidebar, 10);

const END_EVENT = "sidebar-transition-end";
const ATTRIBUTE = "data-sidebar-transition";

let endTimer: ReturnType<typeof setTimeout> | undefined;

/** Call when the sidebar starts collapsing or expanding. */
export function startSidebarTransition(): void {
  document.documentElement.setAttribute(ATTRIBUTE, "true");
  clearTimeout(endTimer);
  // A little after the CSS transition, so the final width has settled when listeners measure.
  endTimer = setTimeout(() => {
    document.documentElement.removeAttribute(ATTRIBUTE);
    window.dispatchEvent(new Event(END_EVENT));
  }, SIDEBAR_TRANSITION_MS + 50);
}

export function isSidebarTransitioning(): boolean {
  return document.documentElement.hasAttribute(ATTRIBUTE);
}

/** Subscribes to the end of a sidebar transition; returns the unsubscribe function. */
export function onSidebarTransitionEnd(listener: () => void): () => void {
  window.addEventListener(END_EVENT, listener);
  return () => window.removeEventListener(END_EVENT, listener);
}
