import { notFound } from "next/navigation";

/**
 * Always renders `not-found`, so there is no segment for the instant-navigation check to
 * validate; without opting out it logs an error in development for every unknown path.
 */
export const instant = false;

/** Sends unknown paths under a locale to the localized `not-found` page. */
export default function UnmatchedPage() {
  notFound();
}
