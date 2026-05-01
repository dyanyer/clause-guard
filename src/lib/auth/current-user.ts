import { auth } from "@/auth";
import { UnauthorizedError } from "@/lib/api/errors";
import { isDevAuthAllowed } from "@/lib/auth/dev-auth";
import { prisma } from "@/lib/db";

export type CurrentUser = {
  id: string;
  email?: string | null;
};

export async function getCurrentUser(request?: Request): Promise<CurrentUser | null> {
  if (isDevAuthAllowed()) {
    const id = request?.headers.get("x-dev-user-id") ?? process.env.DEV_USER_ID;
    const email = request?.headers.get("x-dev-user-email");

    if (id) {
      await prisma.user.upsert({
        where: { id },
        update: email ? { email } : {},
        create: {
          id,
          email,
          name: "Local Dev User"
        }
      });

      return {
        id,
        email
      };
    }
  }

  const session = await auth();
  const id = session?.user?.id;

  if (!id) {
    return null;
  }

  return {
    id,
    email: session.user.email
  };
}

export async function requireCurrentUser(request?: Request): Promise<CurrentUser> {
  const user = await getCurrentUser(request);

  if (!user) {
    throw new UnauthorizedError();
  }

  return user;
}
