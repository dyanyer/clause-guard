import type { NextRequest } from "next/server";
import { contractUploadRequestSchema, listContractsQuerySchema } from "@/lib/api/contracts-validation";
import { handleApiError, jsonOk, readJson } from "@/lib/api/http";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { createContractForUser, listContractsForUser } from "@/lib/contracts/contracts-service";

export async function POST(request: NextRequest) {
  try {
    const user = await requireCurrentUser(request);
    const body = await readJson(request);
    const input = contractUploadRequestSchema.parse(body);
    const contract = await createContractForUser(user.id, input);

    return jsonOk({ contract }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireCurrentUser(request);
    const query = listContractsQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const result = await listContractsForUser({
      userId: user.id,
      cursor: query.cursor,
      limit: query.limit
    });

    return jsonOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
