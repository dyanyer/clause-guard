import { describe, expect, it } from "vitest";
import { validateEnv, EnvironmentError } from "@/lib/env/validate-env";

const COMPLETE_ENV = {
  DATABASE_URL: "postgresql://localhost/test",
  AUTH_SECRET: "secret",
  REDIS_URL: "redis://localhost:6379",
  S3_ENDPOINT: "http://localhost:9000",
  S3_BUCKET: "test-bucket",
  S3_ACCESS_KEY_ID: "access",
  S3_SECRET_ACCESS_KEY: "secret",
  CONTRACT_FILE_ENCRYPTION_KEY: "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
};

describe("validateEnv", () => {
  it("does not throw when all required variables are present", () => {
    expect(() => validateEnv(COMPLETE_ENV)).not.toThrow();
  });

  it("throws EnvironmentError listing each missing variable", () => {
    const { DATABASE_URL: _db, AUTH_SECRET: _auth, ...rest } = COMPLETE_ENV;
    const error = (() => {
      try {
        validateEnv(rest);
      } catch (e) {
        return e;
      }
    })();

    expect(error).toBeInstanceOf(EnvironmentError);
    const envError = error as EnvironmentError;
    expect(envError.missing).toContain("DATABASE_URL");
    expect(envError.missing).toContain("AUTH_SECRET");
    expect(envError.missing).toHaveLength(2);
  });

  it("throws for a completely empty env", () => {
    const error = (() => {
      try {
        validateEnv({});
      } catch (e) {
        return e;
      }
    })();

    expect(error).toBeInstanceOf(EnvironmentError);
    const envError = error as EnvironmentError;
    expect(envError.missing.length).toBeGreaterThan(0);
  });

  it("throws for a single missing variable", () => {
    const { CONTRACT_FILE_ENCRYPTION_KEY: _key, ...rest } = COMPLETE_ENV;
    expect(() => validateEnv(rest)).toThrow(EnvironmentError);
    expect(() => validateEnv(rest)).toThrow("CONTRACT_FILE_ENCRYPTION_KEY");
  });

  it("error message lists all missing variables", () => {
    try {
      validateEnv({});
    } catch (error) {
      expect(error).toBeInstanceOf(EnvironmentError);
      expect((error as EnvironmentError).message).toContain("DATABASE_URL");
      expect((error as EnvironmentError).message).toContain("CONTRACT_FILE_ENCRYPTION_KEY");
    }
  });
});
