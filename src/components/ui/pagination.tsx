import { formatMessage } from "@/i18n/format-message";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { LinkPendingReporter } from "./pending-region";
import { Current, DisabledStep, PaginationNav, StepLink } from "./pagination.styles";

type PaginationProps = {
  page: number;
  totalPages: number;
  /** Builds the URL of a page, keeping whatever state (filters, locale) the caller needs. */
  hrefForPage: (page: number) => string;
  labels: {
    label: string;
    previous: string;
    next: string;
    pageOf: string;
  };
};

/**
 * Link-based pagination: each page is a URL, so it is shareable and works without JS. While the
 * next page loads, the links keep the view pending, so the table shimmers instead of sitting
 * still.
 */
export function Pagination({ page, totalPages, hrefForPage, labels }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <PaginationNav aria-label={labels.label}>
      {page > 1 ? (
        <StepLink href={hrefForPage(page - 1)} scroll={false} rel="prev">
          <ChevronLeftIcon />
          {labels.previous}
          <LinkPendingReporter />
        </StepLink>
      ) : (
        <DisabledStep>
          <ChevronLeftIcon />
          {labels.previous}
        </DisabledStep>
      )}
      <Current aria-current="page">
        {formatMessage(labels.pageOf, { page, total: totalPages })}
      </Current>
      {page < totalPages ? (
        <StepLink href={hrefForPage(page + 1)} scroll={false} rel="next">
          {labels.next}
          <ChevronRightIcon />
          <LinkPendingReporter />
        </StepLink>
      ) : (
        <DisabledStep>
          {labels.next}
          <ChevronRightIcon />
        </DisabledStep>
      )}
    </PaginationNav>
  );
}
