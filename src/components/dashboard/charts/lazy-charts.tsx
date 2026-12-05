"use client";

import dynamic from "next/dynamic";
import { ChartAreaSkeleton } from "../dashboard-skeletons";

/**
 * Charts are client-only and heavy (Recharts), so they load on demand and never block the
 * server-rendered cards and table. Meanwhile a shimmering plot of the same height holds their
 * place.
 */
export const LazyVolumeByIndustryChart = dynamic(() => import("./volume-by-industry-chart"), {
  ssr: false,
  loading: () => <ChartAreaSkeleton height={300} />,
});

export const LazyTrendChart = dynamic(() => import("./trend-chart"), {
  ssr: false,
  loading: () => <ChartAreaSkeleton height={280} />,
});
