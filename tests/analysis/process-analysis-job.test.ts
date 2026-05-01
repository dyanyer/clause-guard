import { describe, expect, it, vi } from "vitest";
import { processAnalysisJob } from "@/lib/analysis/process-analysis-job";
import type { ContractObjectStorage } from "@/lib/storage/object-storage";

function createFakeDb() {
  const state = {
    analysisJobs: [
      {
        id: "job_1",
        contractId: "contract_1",
        status: "QUEUED",
        provider: null,
        model: null,
        queuedAt: new Date(),
        startedAt: null as Date | null,
        completedAt: null as Date | null,
        errorCode: null as string | null,
        errorMessage: null as string | null
      }
    ],
    contracts: [
      {
        id: "contract_1",
        userId: "user_1",
        title: "Sample Agreement",
        originalFileName: "sample.txt",
        contentType: "text/plain",
        sizeBytes: 100,
        storageBucket: "bucket",
        storageKey: "key",
        storageVersion: null,
        encrypted: true,
        textHash: "hash",
        status: "PROCESSING",
        deletedAt: null as Date | null,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ],
    findings: [] as Array<Record<string, unknown>>
  };

  const db = {
    analysisJob: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        return state.analysisJobs.find((job) => job.id === where.id) ?? null;
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const job = state.analysisJobs.find((candidate) => candidate.id === where.id);

        if (!job) {
          throw new Error("Analysis job not found");
        }

        Object.assign(job, data);
        return job;
      })
    },
    contract: {
      findFirst: vi.fn(async ({ where }: { where: { id: string; userId: string; deletedAt: null } }) => {
        return (
          state.contracts.find(
            (contract) => contract.id === where.id && contract.userId === where.userId && contract.deletedAt === where.deletedAt
          ) ?? null
        );
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const contract = state.contracts.find((candidate) => candidate.id === where.id);

        if (!contract) {
          throw new Error("Contract not found");
        }

        Object.assign(contract, data);
        return contract;
      }),
      updateMany: vi.fn(async (input: { where: { id: string; userId: string; deletedAt: null }; data: Record<string, unknown> }) => {
        const { where, data } = input;
        const matchingContracts = state.contracts.filter(
          (contract) => contract.id === where.id && contract.userId === where.userId && contract.deletedAt === where.deletedAt
        );

        matchingContracts.forEach((contract) => {
          Object.assign(contract, data);
        });

        return { count: matchingContracts.length };
      })
    },
    clauseFinding: {
      deleteMany: vi.fn(async ({ where }: { where: { contractId?: string; analysisJobId?: string } }) => {
        const before = state.findings.length;
        state.findings = state.findings.filter((finding) => {
          if (where.analysisJobId) {
            return finding.analysisJobId !== where.analysisJobId;
          }

          return finding.contractId !== where.contractId;
        });
        return { count: before - state.findings.length };
      }),
      createMany: vi.fn(async ({ data }: { data: Array<Record<string, unknown>> }) => {
        state.findings.push(...data);
        return { count: data.length };
      })
    }
  };

  return { db, state };
}

describe("processAnalysisJob", () => {
  it("persists findings for a plain-text contract", async () => {
    const { db, state } = createFakeDb();
    const storage: ContractObjectStorage = {
      putEncryptedContractText: vi.fn(),
      deleteObject: vi.fn(),
      getDecryptedContractText: vi.fn(async () =>
        [
          "1. Non-Compete",
          "For twenty-four months after termination, Contractor shall not engage in any business that competes with Company within North America.",
          "",
          "2. Payment",
          "Client will pay invoices net 30."
        ].join("\n")
      )
    };

    const result = await processAnalysisJob(
      {
        analysisJobId: "job_1",
        contractId: "contract_1",
        userId: "user_1"
      },
      { db: db as never, storage }
    );

    expect(result.status).toBe("SUCCEEDED");
    expect(result.findingsCreated).toBeGreaterThan(0);
    expect(state.analysisJobs[0]?.status).toBe("SUCCEEDED");
    expect(state.contracts[0]?.status).toBe("ANALYZED");
    expect(state.findings.length).toBeGreaterThan(0);
    expect(state.findings[0]).toMatchObject({
      contractId: "contract_1",
      analysisJobId: "job_1",
      legalDisclaimer: "This tool provides AI-generated contract insights for educational purposes only and does not constitute legal advice."
    });
  });

  it("does not duplicate findings if the same job is processed again", async () => {
    const { db, state } = createFakeDb();
    const storage: ContractObjectStorage = {
      putEncryptedContractText: vi.fn(),
      deleteObject: vi.fn(),
      getDecryptedContractText: vi.fn(async () =>
        [
          "1. Non-Compete",
          "For twenty-four months after termination, Contractor shall not engage in any business that competes with Company within North America."
        ].join("\n")
      )
    };
    const payload = {
      analysisJobId: "job_1",
      contractId: "contract_1",
      userId: "user_1"
    };

    await processAnalysisJob(payload, { db: db as never, storage });
    const firstFindingCount = state.findings.length;
    await processAnalysisJob(payload, { db: db as never, storage });

    expect(firstFindingCount).toBeGreaterThan(0);
    expect(state.findings).toHaveLength(firstFindingCount);
  });

  it("marks the analysis job as failed with safe metadata when processing fails", async () => {
    const { db, state } = createFakeDb();
    const storage: ContractObjectStorage = {
      putEncryptedContractText: vi.fn(),
      deleteObject: vi.fn(),
      getDecryptedContractText: vi.fn(async () => {
        throw new Error("RAW SECRET CONTRACT TEXT");
      })
    };

    const result = await processAnalysisJob(
      {
        analysisJobId: "job_1",
        contractId: "contract_1",
        userId: "user_1"
      },
      { db: db as never, storage }
    );

    expect(result.status).toBe("FAILED");
    expect(state.analysisJobs[0]?.status).toBe("FAILED");
    expect(state.analysisJobs[0]?.errorCode).toBe("Error");
    expect(state.analysisJobs[0]?.errorMessage).toBe("Analysis processing failed");
    expect(JSON.stringify(state.analysisJobs[0])).not.toContain("RAW SECRET CONTRACT TEXT");
    expect(state.contracts[0]?.status).toBe("FAILED");
  });
});
