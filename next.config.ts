import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // SSR-stable class names and readable component names in development.
  compiler: { styledComponents: true },
  partialPrefetching: true,
  // The default bottom-left spot covers the sidebar's Logout icon in development.
  devIndicators: { position: "bottom-right" },
  cacheLife: {
    /**
     * Profile for data derived from the transactions (demo file or API).
     * Entries can live long and could be invalidated explicitly through the
     * `transactions` cache tag.
     */
    dataset: {
      stale: 60 * 5,
      revalidate: 60 * 60,
      expire: 60 * 60 * 24,
    },
  },
  // Demo mode reads this file at runtime through a computed path, which tracing can't see.
  outputFileTracingIncludes: {
    "/[lang]/dashboard": ["./data/transactions.json"],
    "/[lang]/dashboard/transactions": ["./data/transactions.json"],
  },
};

export default nextConfig;
