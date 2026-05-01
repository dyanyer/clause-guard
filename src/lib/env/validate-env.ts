/**
 * Validates that all required environment variables are present.
 * Call this at worker startup or from the health check route.
 * Throws with a clear list of every missing variable rather than
 * failing silently on the first one.
 */

const REQUIRED_VARS = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "REDIS_URL",
  "S3_ENDPOINT",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "CONTRACT_FILE_ENCRYPTION_KEY"
] as const;

export type RequiredEnvVar = (typeof REQUIRED_VARS)[number];

export class EnvironmentError extends Error {
  constructor(public readonly missing: string[]) {
    super(`Missing required environment variables: ${missing.join(", ")}`);
    this.name = "EnvironmentError";
  }
}

export function validateEnv(env: Record<string, string | undefined> = process.env): void {
  const missing = REQUIRED_VARS.filter((key) => !env[key]);

  if (missing.length > 0) {
    throw new EnvironmentError(missing);
  }
}

export function isDevAuthSafe(): boolean {
  const nodeEnv = process.env.NODE_ENV;
  const allowDevAuth = process.env.ALLOW_DEV_AUTH;
  return (nodeEnv === "development" || nodeEnv === "test") && allowDevAuth === "true";
}
