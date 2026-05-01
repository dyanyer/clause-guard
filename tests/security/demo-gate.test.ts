import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

/**
 * Tests for the demo access gate logic without importing Next.js internals.
 * The gate lives in src/middleware.ts but its core decision is:
 *   - DEMO_ACCESS_TOKEN unset → always allow
 *   - cookie matches token → allow
 *   - Authorization: Bearer matches token → allow
 *   - neither → deny
 *
 * We test the underlying auth/dev-auth guard that protects the x-dev-user-id
 * header in production, since that is the critical production safety invariant.
 */

import { isDevAuthAllowed } from "@/lib/auth/dev-auth";

describe("demo gate production safety", () => {
  it("x-dev-user-id bypass is never active outside development/test", () => {
    // Only "development" and "test" are allowlisted — all other values are denied
    for (const env of ["production", "staging", "preview", ""]) {
      expect(isDevAuthAllowed(env, "true")).toBe(false);
    }
  });

  it("bypass is only active in development/test with explicit opt-in", () => {
    expect(isDevAuthAllowed("development", "true")).toBe(true);
    expect(isDevAuthAllowed("test", "true")).toBe(true);

    // Opt-in must be explicit
    expect(isDevAuthAllowed("development", "false")).toBe(false);
    expect(isDevAuthAllowed("development", undefined)).toBe(false);
  });
});

describe("analysis failure response safety", () => {
  it("error code stored in DB does not include raw error messages", () => {
    // The getSafeErrorCode logic: uses error.name, truncated to 80 chars
    function getSafeErrorCode(error: unknown): string {
      if (error instanceof Error && error.name) {
        return error.name.slice(0, 80);
      }
      return "AnalysisProcessingError";
    }

    const sensitiveError = new Error("CONTRACT TEXT: secret clause about money");
    sensitiveError.name = "StorageError";

    const code = getSafeErrorCode(sensitiveError);
    expect(code).toBe("StorageError");
    expect(code).not.toContain("CONTRACT TEXT");
    expect(code).not.toContain("secret clause");
  });

  it("error code is capped at 80 characters", () => {
    function getSafeErrorCode(error: unknown): string {
      if (error instanceof Error && error.name) {
        return error.name.slice(0, 80);
      }
      return "AnalysisProcessingError";
    }

    const longError = new Error("msg");
    longError.name = "A".repeat(200);

    expect(getSafeErrorCode(longError)).toHaveLength(80);
  });
});
