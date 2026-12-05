import "server-only";
import { z } from "zod";
import { emailSchema, passwordSchema } from "./credentials";

type EnvInput = Record<string, string | undefined>;

/** Empty values (`KEY=` in a .env file) count as unset. */
function withoutEmptyValues(input: EnvInput): EnvInput {
  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => [key, value === "" ? undefined : value]),
  );
}

function parseEnv<Schema extends z.ZodType>(schema: Schema, input: EnvInput): z.output<Schema> {
  const result = schema.safeParse(withoutEmptyValues(input));
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment variables: ${issues}`);
  }
  return result.data;
}

// Auth ---------------------------------------------------------------------------------------

const serverEnvSchema = z.object({
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must have at least 32 characters"),
  BETTER_AUTH_URL: z.url().optional(),
  // The demo account follows the login form's rules, so a password no one could type fails here.
  DEMO_USER_EMAIL: emailSchema,
  DEMO_USER_PASSWORD: passwordSchema,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Pure parser behind `getServerEnv`, exported for tests. */
export function parseServerEnv(input: EnvInput): ServerEnv {
  return parseEnv(serverEnvSchema, input);
}

let cachedServerEnv: ServerEnv | undefined;

/**
 * Validates and returns the auth environment variables.
 * Parsed lazily so that routes which never touch auth do not require them at build time.
 */
export function getServerEnv(): ServerEnv {
  cachedServerEnv ??= parseServerEnv(process.env);
  return cachedServerEnv;
}

// HTTP mode ----------------------------------------------------------------------------------

/** Demo answers API calls with local files; live calls the real API at `baseUrl`. */
export type HttpMode = { kind: "demo" } | { kind: "live"; baseUrl: string };

const httpEnvSchema = z
  .object({
    DEMO_MODE: z
      .enum(["true", "false"], { error: "DEMO_MODE must be true or false" })
      .default("false"),
    API_BASE_URL: z
      .url({ protocol: /^https?$/, error: "API_BASE_URL must be an http(s) URL" })
      .optional(),
  })
  .transform((env, context): HttpMode => {
    if (env.DEMO_MODE === "true") return { kind: "demo" };
    if (!env.API_BASE_URL) {
      context.issues.push({
        code: "custom",
        message: "API_BASE_URL is required unless DEMO_MODE=true",
        path: ["API_BASE_URL"],
        input: env.API_BASE_URL,
      });
      return z.NEVER;
    }
    return { kind: "live", baseUrl: env.API_BASE_URL };
  });

/** Pure parser behind `getHttpMode`, exported for tests. */
export function parseHttpMode(input: EnvInput): HttpMode {
  return parseEnv(httpEnvSchema, input);
}

let cachedHttpMode: HttpMode | undefined;

/** Which mode the HTTP utility runs in, read from `DEMO_MODE` and `API_BASE_URL`. */
export function getHttpMode(): HttpMode {
  cachedHttpMode ??= parseHttpMode(process.env);
  return cachedHttpMode;
}
