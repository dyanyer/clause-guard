import type { AnalysisStatus } from "@/lib/client/status";

export const DEMO_USER_ID = "dev_user_1";

export type ContractSummary = {
  id: string;
  title: string;
  originalFileName: string | null;
  contentType: string;
  sizeBytes: number;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type Finding = {
  id: string;
  clauseId: string;
  clauseType: string;
  quotedText: string;
  riskScore: number;
  riskBand: string;
  confidence: number;
  isLowConfidence: boolean;
  explanation: string;
  legalDisclaimer: string;
  attorneyReviewNotice: string | null;
  signals: unknown[];
};

export type AnalysisResponse = {
  contractId: string;
  status: AnalysisStatus;
  analysisJob: {
    id: string;
    contractId: string;
    status: AnalysisStatus;
    rawStatus: string;
    provider: string | null;
    model: string | null;
    queuedAt: string;
    startedAt: string | null;
    completedAt: string | null;
  } | null;
  disclaimer: string;
  findings: Finding[];
};

export class ClientApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ClientApiError";
  }
}

export async function createContract(input: { title: string; plainText: string }, fetcher: typeof fetch = fetch) {
  const response = await fetchJson<{ contract: ContractSummary }>(
    "/api/contracts",
    {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        title: input.title,
        contentType: "text/plain",
        plainText: input.plainText
      })
    },
    fetcher
  );

  return response.contract;
}

export async function triggerAnalysis(contractId: string, fetcher: typeof fetch = fetch) {
  return fetchJson<{ analysisJob: { id: string; status: AnalysisStatus; reused: boolean } }>(
    `/api/contracts/${contractId}/analyze`,
    {
      method: "POST"
    },
    fetcher
  );
}

export async function getAnalysis(contractId: string, fetcher: typeof fetch = fetch) {
  return fetchJson<AnalysisResponse>(`/api/contracts/${contractId}/analysis`, {}, fetcher);
}

export async function listContracts(fetcher: typeof fetch = fetch) {
  return fetchJson<{ contracts: ContractSummary[]; nextCursor: string | null }>("/api/contracts", {}, fetcher);
}

export async function deleteContract(contractId: string, fetcher: typeof fetch = fetch) {
  return fetchJson<{ id: string; deleted: boolean }>(
    `/api/contracts/${contractId}`,
    {
      method: "DELETE"
    },
    fetcher
  );
}

async function fetchJson<T>(url: string, init: RequestInit, fetcher: typeof fetch): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("x-dev-user-id", DEMO_USER_ID);

  const response = await fetcher(url, {
    ...init,
    headers
  });

  const bodyText = await response.text();
  const body = bodyText ? JSON.parse(bodyText) : null;

  if (!response.ok) {
    throw new ClientApiError(body?.error?.message ?? "Request failed", response.status);
  }

  return body as T;
}
