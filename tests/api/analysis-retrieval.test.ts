import { describe, expect, it, vi } from "vitest";
import { LEGAL_DISCLAIMER } from "@/lib/constants";
import { NotFoundError } from "@/lib/api/errors";
import { getContractAnalysisForUser } from "@/lib/contracts/contracts-service";

type FakeJob = {
  id: string;
  contractId: string;
  status: string;
  provider: string | null;
  model: string | null;
  queuedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
};

function createAnalysisDb(options: { ownerId?: string; jobs?: FakeJob[] } = {}) {
  const ownerId = options.ownerId ?? "user_1";
  const rawFullContractText = "FULL RAW CONTRACT TEXT THAT SHOULD NOT BE RETURNED";
  const contract = {
    id: "contract_1",
    userId: ownerId,
    title: "Sample Agreement",
    originalFileName: "sample.txt",
    contentType: "text/plain",
    sizeBytes: rawFullContractText.length,
    status: "ANALYZED",
    deletedAt: null,
    createdAt: new Date("2026-05-01T00:00:00.000Z"),
    updatedAt: new Date("2026-05-01T00:00:00.000Z"),
    analysisJobs: options.jobs ?? [
      {
        id: "job_1",
        contractId: "contract_1",
        status: "SUCCEEDED",
        provider: "deterministic",
        model: null,
        queuedAt: new Date("2026-05-01T00:00:00.000Z"),
        startedAt: new Date("2026-05-01T00:00:01.000Z"),
        completedAt: new Date("2026-05-01T00:00:02.000Z")
      }
    ]
  };
  const findings = [
    {
      id: "finding_1",
      contractId: "contract_1",
      analysisJobId: "job_1",
      clauseId: "c_0001",
      clauseType: "PAYMENT_TERMS",
      quotedText: "Client will pay invoices net 30.",
      riskScore: 12,
      riskBand: "LOW",
      confidence: 0.65,
      isLowConfidence: false,
      explanation: "Payment timing is stated clearly.",
      legalDisclaimer: LEGAL_DISCLAIMER,
      attorneyReviewNotice: null,
      signals: []
    }
  ];

  return {
    rawFullContractText,
    db: {
      contract: {
        findFirst: vi.fn(async ({ where }: { where: { id: string; userId: string; deletedAt: null } }) => {
          if (where.id === contract.id && where.userId === contract.userId && where.deletedAt === null) {
            return contract;
          }

          return null;
        })
      },
      clauseFinding: {
        findMany: vi.fn(
          async ({ where }: { where: { contractId: string; analysisJobId: string } }) =>
            findings.filter((finding) => finding.contractId === where.contractId && finding.analysisJobId === where.analysisJobId)
        )
      }
    }
  };
}

describe("getContractAnalysisForUser", () => {
  it("returns analysis only for the owning user", async () => {
    const { db } = createAnalysisDb({ ownerId: "user_1" });

    await expect(getContractAnalysisForUser("user_2", "contract_1", db as never)).rejects.toThrow(NotFoundError);
    expect(db.contract.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: "contract_1",
          userId: "user_2",
          deletedAt: null
        })
      })
    );
  });

  it("returns not_started before analysis exists", async () => {
    const { db } = createAnalysisDb({ jobs: [] });

    const response = await getContractAnalysisForUser("user_1", "contract_1", db as never);

    expect(response.status).toBe("not_started");
    expect(response.analysisJob).toBeNull();
    expect(response.findings).toEqual([]);
  });

  it.each([
    ["QUEUED", "queued"],
    ["RUNNING", "processing"],
    ["FAILED", "failed"]
  ])("returns %s jobs as %s without findings", async (rawStatus, publicStatus) => {
    const { db } = createAnalysisDb({
      jobs: [
        {
          id: "job_1",
          contractId: "contract_1",
          status: rawStatus,
          provider: "deterministic",
          model: null,
          queuedAt: new Date("2026-05-01T00:00:00.000Z"),
          startedAt: rawStatus === "QUEUED" ? null : new Date("2026-05-01T00:00:01.000Z"),
          completedAt: rawStatus === "FAILED" ? new Date("2026-05-01T00:00:02.000Z") : null
        }
      ]
    });

    const response = await getContractAnalysisForUser("user_1", "contract_1", db as never);

    expect(response.status).toBe(publicStatus);
    expect(response.analysisJob?.status).toBe(publicStatus);
    expect(response.findings).toEqual([]);
  });

  it("returns completed findings for the latest completed job only", async () => {
    const { db, rawFullContractText } = createAnalysisDb();

    const response = await getContractAnalysisForUser("user_1", "contract_1", db as never);

    expect(response.status).toBe("completed");
    expect(response.disclaimer).toBe(LEGAL_DISCLAIMER);
    expect(response.analysisJob?.status).toBe("completed");
    expect(response.analysisJob?.rawStatus).toBe("SUCCEEDED");
    expect(response.findings).toHaveLength(1);
    expect(JSON.stringify(response)).not.toContain(rawFullContractText);
    expect(response).not.toHaveProperty("plainText");
    expect(response).not.toHaveProperty("text");
  });
});
