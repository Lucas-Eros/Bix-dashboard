import { NextResponse, type NextRequest } from "next/server";

/**
 * One concern of the request proxy. Returning a response ends the chain;
 * returning `undefined` hands the request to the next handler.
 */
export type ProxyHandler = (
  request: NextRequest,
) => Response | undefined | Promise<Response | undefined>;

/** Composes handlers in order, falling through to `NextResponse.next()`. */
export function createProxyChain(handlers: readonly ProxyHandler[]) {
  return async function runProxyChain(request: NextRequest): Promise<Response> {
    for (const handler of handlers) {
      const response = await handler(request);
      if (response) return response;
    }
    return NextResponse.next();
  };
}
