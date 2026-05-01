import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DEMO_TOKEN = process.env.DEMO_ACCESS_TOKEN;
const COOKIE_NAME = "demo_token";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function POST(request: NextRequest) {
  if (!DEMO_TOKEN) {
    return NextResponse.json({ error: { code: "not_configured", message: "Demo gate is not enabled" } }, { status: 404 });
  }

  let token: string | undefined;
  try {
    const body = (await request.json()) as { token?: unknown };
    token = typeof body.token === "string" ? body.token : undefined;
  } catch {
    return NextResponse.json({ error: { code: "bad_request", message: "Invalid JSON body" } }, { status: 400 });
  }

  if (!token || token !== DEMO_TOKEN) {
    return NextResponse.json({ error: { code: "forbidden", message: "Invalid access token" } }, { status: 403 });
  }

  const next = request.nextUrl.searchParams.get("next") ?? "/";
  const response = NextResponse.json({ ok: true, redirect: next });

  response.cookies.set(COOKIE_NAME, DEMO_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: COOKIE_MAX_AGE,
    path: "/"
  });

  return response;
}
