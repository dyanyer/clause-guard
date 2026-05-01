import { describe, expect, it } from "vitest";
import { ForbiddenError, NotFoundError } from "@/lib/api/errors";
import { isDevAuthAllowed } from "@/lib/auth/dev-auth";
import { assertUserOwnsResource } from "@/lib/security/ownership";

describe("assertUserOwnsResource", () => {
  it("allows access when the user owns the resource", () => {
    expect(() =>
      assertUserOwnsResource(
        {
          id: "contract_1",
          userId: "user_1",
          deletedAt: null
        },
        "user_1"
      )
    ).not.toThrow();
  });

  it("throws forbidden when another user owns the resource", () => {
    expect(() =>
      assertUserOwnsResource(
        {
          id: "contract_1",
          userId: "user_2",
          deletedAt: null
        },
        "user_1"
      )
    ).toThrow(ForbiddenError);
  });

  it("treats missing or deleted resources as not found", () => {
    expect(() => assertUserOwnsResource(null, "user_1")).toThrow(NotFoundError);
    expect(() =>
      assertUserOwnsResource(
        {
          id: "contract_1",
          userId: "user_1",
          deletedAt: new Date()
        },
        "user_1"
      )
    ).toThrow(NotFoundError);
  });
});

describe("isDevAuthAllowed", () => {
  it("allows dev auth only in development or test", () => {
    expect(isDevAuthAllowed("development", "true")).toBe(true);
    expect(isDevAuthAllowed("test", "true")).toBe(true);
    expect(isDevAuthAllowed("production", "true")).toBe(false);
    expect(isDevAuthAllowed("staging", "true")).toBe(false);
    expect(isDevAuthAllowed("development", "false")).toBe(false);
  });
});
