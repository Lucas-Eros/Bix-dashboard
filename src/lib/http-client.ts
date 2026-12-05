import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getHttpMode, type HttpMode } from "./env";

/**
 * HTTP utility for every call the app makes to its data API. It reads the mode from the
 * environment (`DEMO_MODE`, `API_BASE_URL`) and picks how calls are answered:
 *
 * - demo: each API path is served from a local file (`data/transactions.json` for
 *   `/transactions`), so the app runs without any backend;
 * - live: a real `fetch` to `API_BASE_URL` + path, with a timeout.
 *
 * Callers only see `HttpClient` and never know which mode is active.
 */
export interface HttpClient {
  /** GETs `path` and returns the parsed JSON body. */
  getJson(path: string): Promise<unknown>;
}

/** Paths of the data API. Demo mode must answer each one. */
export const API_PATHS = {
  transactions: "/transactions",
} as const;

type ApiPath = (typeof API_PATHS)[keyof typeof API_PATHS];

/** Local files that stand in for the API in demo mode. */
export const DEMO_RESPONSE_FILES: Record<ApiPath, string> = {
  [API_PATHS.transactions]: path.join(process.cwd(), "data", "transactions.json"),
};

export const DEFAULT_HTTP_TIMEOUT_MS = 10_000;

/** One error type for network failures, timeouts, non-2xx responses and invalid JSON. */
export class HttpError extends Error {
  constructor(
    message: string,
    readonly url: string,
    readonly status?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "HttpError";
  }
}

type FetchFn = (input: string, init: RequestInit) => Promise<Response>;

type FetchHttpClientOptions = {
  /** Absolute base URL; its path is kept: (`https://api.x/v1`, `/transactions`). */
  baseUrl: string;
  timeoutMs?: number;
  /** Sent with every request (an API key, for instance). */
  headers?: Record<string, string>;
  /** Injectable for tests; defaults to the global `fetch`. */
  fetchFn?: FetchFn;
};

/** Joins without dropping the base path, unlike `new URL("/x", base)`. */
function joinUrl(baseUrl: string, apiPath: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${apiPath.replace(/^\/+/, "")}`;
}

/** Live mode: real requests with `fetch`. */
export function createFetchHttpClient({
  baseUrl,
  timeoutMs = DEFAULT_HTTP_TIMEOUT_MS,
  headers = {},
  fetchFn = (input, init) => fetch(input, init),
}: FetchHttpClientOptions): HttpClient {
  return {
    async getJson(apiPath) {
      const url = joinUrl(baseUrl, apiPath);

      let response: Response;
      try {
        response = await fetchFn(url, {
          method: "GET",
          headers: { Accept: "application/json", ...headers },
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (error) {
        throw new HttpError(`Request to ${url} failed`, url, undefined, { cause: error });
      }

      if (!response.ok) {
        throw new HttpError(
          `Request to ${url} failed with status ${response.status}`,
          url,
          response.status,
        );
      }

      try {
        return (await response.json()) as unknown;
      } catch (error) {
        throw new HttpError(`Response from ${url} is not valid JSON`, url, response.status, {
          cause: error,
        });
      }
    },
  };
}

/** Demo mode: answers each known API path with the JSON content of its local file. */
export function createDemoHttpClient(
  files: Readonly<Record<string, string>> = DEMO_RESPONSE_FILES,
): HttpClient {
  return {
    async getJson(apiPath) {
      const file = Object.hasOwn(files, apiPath) ? files[apiPath] : undefined;
      if (!file) {
        throw new HttpError(`Demo mode has no response for ${apiPath}`, apiPath, 404);
      }

      try {
        return JSON.parse(await readFile(file, "utf8")) as unknown;
      } catch (error) {
        throw new HttpError(`Demo response for ${apiPath} could not be read`, apiPath, 500, {
          cause: error,
        });
      }
    },
  };
}

/** The client for a given mode. */
export function createHttpClient(mode: HttpMode): HttpClient {
  return mode.kind === "demo"
    ? createDemoHttpClient()
    : createFetchHttpClient({ baseUrl: mode.baseUrl });
}

let sharedClient: HttpClient | undefined;

/** The client for the mode set in the environment. */
export function getHttpClient(): HttpClient {
  sharedClient ??= createHttpClient(getHttpMode());
  return sharedClient;
}
