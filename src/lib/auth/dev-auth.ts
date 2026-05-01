export function isDevAuthAllowed(nodeEnv: string | undefined = process.env.NODE_ENV, allowDevAuth = process.env.ALLOW_DEV_AUTH) {
  return (nodeEnv === "development" || nodeEnv === "test") && allowDevAuth === "true";
}
