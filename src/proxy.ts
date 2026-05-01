import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DEMO_TOKEN = process.env.DEMO_ACCESS_TOKEN;
const COOKIE_NAME = "demo_token";
const LOGIN_PATH = "/demo-login";

// Routes that are always public regardless of demo gate
const PUBLIC_PATHS = new Set([LOGIN_PATH, "/api/demo-auth"]);

export function proxy(request: NextRequest): NextResponse {
  // No gate configured — pass through
  if (!DEMO_TOKEN) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  // Check cookie first (browser sessions)
  const cookieToken = request.cookies.get(COOKIE_NAME)?.value;
  if (cookieToken && cookieToken === DEMO_TOKEN) {
    return NextResponse.next();
  }

  // Check Authorization: Bearer <token> header (API clients / curl)
  const authHeader = request.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (bearerToken && bearerToken === DEMO_TOKEN) {
    return NextResponse.next();
  }

  // API routes return 401 JSON; browser routes redirect to login
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Demo access token required" } }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = LOGIN_PATH;
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Run on all routes except static assets and Next.js internals
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
