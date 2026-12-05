"use client";

import { useLinkStatus } from "next/link";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { Region } from "./skeleton.styles";

type PendingRegistry = {
  pending: boolean;
  start: (source: string) => void;
  stop: (source: string) => void;
};

const PendingContext = createContext<PendingRegistry | null>(null);

/**
 * Tracks, across a view, whether what it shows is about to be replaced: new filters sent by a
 * form in the header, another page of a table. Several sources can wait at once; the view is
 * pending while any of them is.
 */
export function PendingProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<ReadonlySet<string>>(() => new Set());

  const start = useCallback((source: string) => {
    setSources((current) => (current.has(source) ? current : new Set(current).add(source)));
  }, []);

  const stop = useCallback((source: string) => {
    setSources((current) => {
      if (!current.has(source)) return current;
      const next = new Set(current);
      next.delete(source);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ pending: sources.size > 0, start, stop }), [sources, start, stop]);
  return <PendingContext value={value}>{children}</PendingContext>;
}

/** Keeps the view pending while `pending` is true, and no longer than the caller is mounted. */
function useReportPending(pending: boolean) {
  const source = useId();
  const registry = use(PendingContext);
  const start = registry?.start;
  const stop = registry?.stop;

  useEffect(() => {
    if (!pending || !start || !stop) return;
    start(source);
    return () => stop(source);
  }, [pending, source, start, stop]);
}

/** Placed inside a form: the view is pending while the form is being submitted. */
export function FormPendingReporter() {
  const { pending } = useFormStatus();
  useReportPending(pending);
  return null;
}

/** Placed inside a <Link>: the view is pending while the navigation it started is. */
export function LinkPendingReporter() {
  const { pending } = useLinkStatus();
  useReportPending(pending);
  return null;
}

/** The data of a view: while it is pending, its cards shimmer under a pale wash and are busy. */
export function PendingRegion({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pending = use(PendingContext)?.pending ?? false;
  return (
    <Region className={className} data-pending={pending} aria-busy={pending || undefined}>
      {children}
    </Region>
  );
}
