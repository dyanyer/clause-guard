import type { NextRequest } from "next/server";
import { contractIdParamsSchema } from "@/lib/api/contracts-validation";
import { handleApiError, jsonOk } from "@/lib/api/http";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getContractAnalysisForUser } from "@/lib/contracts/contracts-service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireCurrentUser(request);
    const { id } = contractIdParamsSchema.parse(await context.params);
    const analysis = await getContractAnalysisForUser(user.id, id);

    return jsonOk(analysis);
  } catch (error) {
    return handleApiError(error);
  }
}
