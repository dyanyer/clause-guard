import type { NextRequest } from "next/server";
import { contractIdParamsSchema } from "@/lib/api/contracts-validation";
import { handleApiError, jsonOk } from "@/lib/api/http";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { deleteContractForUser, getContractForUser } from "@/lib/contracts/contracts-service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireCurrentUser(request);
    const { id } = contractIdParamsSchema.parse(await context.params);
    const contract = await getContractForUser(user.id, id);

    return jsonOk({ contract });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireCurrentUser(request);
    const { id } = contractIdParamsSchema.parse(await context.params);
    const result = await deleteContractForUser(user.id, id);

    return jsonOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
