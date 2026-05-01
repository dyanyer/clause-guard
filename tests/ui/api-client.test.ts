import { describe, expect, it, vi } from "vitest";
import { createContract, deleteContract, getAnalysis, listContracts, triggerAnalysis } from "@/lib/client/api";
import { LEGAL_DISCLAIMER } from "@/lib/constants";

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: {
      "content-type": "application/json"
    }
  });
}

describe("client API helpers", () => {
  it("creates contracts with dev-user header and plain-text payload", async () => {
    const fetcher = vi.fn(async () =>
      jsonResponse({
        contract: {
          id: "contract_1",
          title: "Agreement",
          originalFileName: null,
          contentType: "text/plain",
          sizeBytes: 20,
          status: "UPLOADED",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      })
    );

    const contract = await createContract({ title: "Agreement", plainText: "Payment terms" }, fetcher as never);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Headers;

    expect(url).toBe("/api/contracts");
    expect(headers.get("x-dev-user-id")).toBe("dev_user_1");
    expect(JSON.parse(init.body as string)).toMatchObject({
      title: "Agreement",
      contentType: "text/plain",
      plainText: "Payment terms"
    });
    expect(contract.id).toBe("contract_1");
  });

  it("wraps analysis, list, and delete endpoints", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ analysisJob: { id: "job_1", status: "queued", reused: false } }))
      .mockResolvedValueOnce(jsonResponse({ contractId: "contract_1", status: "completed", analysisJob: null, disclaimer: LEGAL_DISCLAIMER, findings: [] }))
      .mockResolvedValueOnce(jsonResponse({ contracts: [], nextCursor: null }))
      .mockResolvedValueOnce(jsonResponse({ id: "contract_1", deleted: true }));

    await expect(triggerAnalysis("contract_1", fetcher as never)).resolves.toMatchObject({ analysisJob: { id: "job_1" } });
    await expect(getAnalysis("contract_1", fetcher as never)).resolves.toMatchObject({ status: "completed" });
    await expect(listContracts(fetcher as never)).resolves.toMatchObject({ contracts: [] });
    await expect(deleteContract("contract_1", fetcher as never)).resolves.toMatchObject({ deleted: true });
  });
});
