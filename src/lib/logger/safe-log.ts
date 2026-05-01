type ErrorLike = {
  name?: string;
  code?: string;
  status?: number;
};

export function safeLogError(context: string, error: unknown) {
  const safeError = error as ErrorLike;

  console.error("ClauseGuard error", {
    context,
    name: safeError?.name ?? "UnknownError",
    code: safeError?.code,
    status: safeError?.status
  });
}
