import { toNextJsHandler } from "better-auth/next-js";
import { getReadyAuth } from "@/services/auth/better-auth-config";

// Created lazily (and with the demo user seeded) so building the app doesn't require auth env vars.
export const { GET, POST } = toNextJsHandler(async (request) =>
  (await getReadyAuth()).handler(request),
);
