import { ForbiddenError, NotFoundError } from "@/lib/api/errors";

export type OwnedResource = {
  id: string;
  userId: string;
  deletedAt?: Date | string | null;
};

export function assertUserOwnsResource(resource: OwnedResource | null, userId: string): asserts resource is OwnedResource {
  if (!resource || resource.deletedAt) {
    throw new NotFoundError();
  }

  if (resource.userId !== userId) {
    throw new ForbiddenError();
  }
}
