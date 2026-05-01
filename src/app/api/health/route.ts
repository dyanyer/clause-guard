import { NextResponse } from "next/server";
import { validateEnv, EnvironmentError } from "@/lib/env/validate-env";

export async function GET() {
  try {
    validateEnv();
  } catch (error) {
    if (error instanceof EnvironmentError) {
      return NextResponse.json(
        {
          ok: false,
          error: "misconfigured",
          missing: error.missing
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: false, error: "unknown" }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
