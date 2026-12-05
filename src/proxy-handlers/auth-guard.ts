import { NextResponse, type NextRequest } from "next/server";
import { getPathnameLocale, stripLocale, withLocale } from "@/i18n/localized-path";
import { DASHBOARD_VIEWS } from "@/lib/dashboard-views";
import type { ProxyHandler } from "./proxy-chain";

type SessionCheck = (request: NextRequest) => Promise<boolean>;

const ENTRY_PATH = "/";
const LOGIN_PATH = "/login";
const PROTECTED_PREFIX = DASHBOARD_VIEWS.overview;

function isProtected(path: string): boolean {
  return path === PROTECTED_PREFIX || path.startsWith(`${PROTECTED_PREFIX}/`);
}

/**
 * Session-based redirects, before anything renders:
 * - the entry page (`/{lang}`) opens the login, or the dashboard when already signed in;
 * - without a valid session (missing, invalid or expired token) the dashboard sends to login;
 * - signed-in users skip the login page.
 * Only navigations (GET/HEAD) are redirected; Server Actions (POST) check the session themselves.
 */
export function createAuthGuard(hasSession: SessionCheck): ProxyHandler {
  return async (request) => {
    if (request.method !== "GET" && request.method !== "HEAD") return undefined;

    const { pathname } = request.nextUrl;
    const locale = getPathnameLocale(pathname);
    if (!locale) return undefined;

    const path = stripLocale(pathname);
    if (!isProtected(path) && path !== LOGIN_PATH && path !== ENTRY_PATH) return undefined;

    const signedIn = await hasSession(request);
    const redirectTo = (target: string) =>
      NextResponse.redirect(new URL(withLocale(locale, target), request.url));

    if (path === ENTRY_PATH) return redirectTo(signedIn ? PROTECTED_PREFIX : LOGIN_PATH);
    if (isProtected(path) && !signedIn) return redirectTo(LOGIN_PATH);
    if (path === LOGIN_PATH && signedIn) return redirectTo(PROTECTED_PREFIX);
    return undefined;
  };
}
