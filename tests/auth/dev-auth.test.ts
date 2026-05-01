import { describe, expect, it } from "vitest";
import { isDevAuthAllowed } from "@/lib/auth/dev-auth";

describe("isDevAuthAllowed", () => {
  it("returns true when NODE_ENV=development and ALLOW_DEV_AUTH=true", () => {
    expect(isDevAuthAllowed("development", "true")).toBe(true);
  });

  it("returns true when NODE_ENV=test and ALLOW_DEV_AUTH=true", () => {
    expect(isDevAuthAllowed("test", "true")).toBe(true);
  });

  it("returns false when NODE_ENV=production regardless of ALLOW_DEV_AUTH", () => {
    expect(isDevAuthAllowed("production", "true")).toBe(false);
  });

  it("returns false when NODE_ENV=production and ALLOW_DEV_AUTH is unset", () => {
    expect(isDevAuthAllowed("production", undefined)).toBe(false);
  });

  it("returns false when ALLOW_DEV_AUTH is not 'true' in development", () => {
    expect(isDevAuthAllowed("development", "false")).toBe(false);
    expect(isDevAuthAllowed("development", "1")).toBe(false);
    expect(isDevAuthAllowed("development", undefined)).toBe(false);
  });

  it("returns false when NODE_ENV is any non-allowlisted value", () => {
    // Only "development" and "test" are allowlisted — any other value is denied
    expect(isDevAuthAllowed("staging", "true")).toBe(false);
    expect(isDevAuthAllowed("preview", "true")).toBe(false);
    expect(isDevAuthAllowed("", "true")).toBe(false);
  });
});
