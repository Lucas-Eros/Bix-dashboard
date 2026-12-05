"use client";

import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";
import { isSidebarTransitioning, onSidebarTransitionEnd } from "@/lib/sidebar-transition";
import { Frame } from "./charts.styles";

type ChartFrameProps = {
  height: number;
  children: (width: number) => ReactNode;
};

/**
 * Gives a chart the width of its container, like `ResponsiveContainer`, except that it does not
 * follow the container while the sidebar is animating: redrawing a chart on every frame makes
 * that animation stutter. It keeps the old width (clipped or with a gap) and updates once when
 * the animation ends.
 */
export function ChartFrame({ height, children }: ChartFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // A transition lets React draw the chart in slices, so a big chart never blocks a frame.
    const measure = () =>
      startTransition(() => setWidth(Math.round(element.getBoundingClientRect().width)));
    const observer = new ResizeObserver(() => {
      if (!isSidebarTransitioning()) measure();
    });
    observer.observe(element);
    const stopListening = onSidebarTransitionEnd(measure);

    return () => {
      observer.disconnect();
      stopListening();
    };
  }, []);

  return (
    <Frame ref={ref} style={{ height }}>
      {width > 0 ? children(width) : null}
    </Frame>
  );
}
