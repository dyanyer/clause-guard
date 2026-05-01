import type { NextRequest } from "next/server";
import { contractIdParamsSchema } from "@/lib/api/contracts-validation";
import { handleApiError, jsonOk } from "@/lib/api/http";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { enqueueContractAnalysisForUser } from "@/lib/contracts/contracts-service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireCurrentUser(request);
    const { id } = contractIdParamsSchema.parse(await context.params);
    const analysisJob = await enqueueContractAnalysisForUser(user.id, id);

    return jsonOk({ analysisJob }, { status: 202 });
  } catch (error) {
    return handleApiError(error);
  }
}
