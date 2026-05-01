import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "@/lib/api/errors";
import { safeLogError } from "@/lib/logger/safe-log";

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError("Request body must be valid JSON", 400, "invalid_json");
  }
}

export function jsonOk<T>(body: T, init?: ResponseInit) {
  return NextResponse.json(body, init);
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "Request validation failed",
          issues: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message
          }))
        }
      },
      { status: 400 }
    );
  }

  if (error instanceof ApiError) {
    if (error.status >= 500) {
      safeLogError("api_error", error);
    }

    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message
        }
      },
      { status: error.status }
    );
  }

  safeLogError("unexpected_api_error", error);

  return NextResponse.json(
    {
      error: {
        code: "internal_server_error",
        message: "Something went wrong"
      }
    },
    { status: 500 }
  );
}
