import { describe, expect, it, vi } from "vitest";
import { enqueueContractAnalysisForUser } from "@/lib/contracts/contracts-service";

type FakeJob = {
  id: string;
  contractId: string;
  status: "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED";
  provider: string;
  model: string | null;
  queuedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function createAnalyzeDb(activeJobStatus: "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED" | null) {
  const state = {
    jobs: (activeJobStatus
      ? [
          {
            id: "job_existing",
            contractId: "contract_1",
            status: activeJobStatus,
            provider: "deterministic",
            model: null,
            queuedAt: new Date("2026-05-01T00:00:00.000Z"),
            startedAt: null,
            completedAt: null,
            createdAt: new Date("2026-05-01T00:00:00.000Z"),
            updatedAt: new Date("2026-05-01T00:00:00.000Z")
          }
        ]
      : []) as FakeJob[]
  };
  const db = {
    contract: {
      findFirst: vi.fn(async () => ({
        id: "contract_1",
        userId: "user_1",
        deletedAt: null
      })),
      update: vi.fn(async () => ({}))
    },
    analysisJob: {
      findFirst: vi.fn(async ({ where }: { where: { status: { in: string[] } } }) => {
        return state.jobs.find((job) => where.status.in.includes(job.status)) ?? null;
      }),
      create: vi.fn(
        async ({ data }: { data: { contractId: string; status: "QUEUED"; provider: string; model: string | null } }) => {
        const job = {
          id: "job_new",
          ...data,
          queuedAt: new Date("2026-05-01T00:01:00.000Z"),
          startedAt: null,
          completedAt: null,
          createdAt: new Date("2026-05-01T00:01:00.000Z"),
          updatedAt: new Date("2026-05-01T00:01:00.000Z")
        };
        state.jobs.push(job);
        return job;
        }
      ),
      update: vi.fn(async () => ({}))
    },
    auditLog: {
      create: vi.fn(async () => ({}))
    },
    $transaction: vi.fn(async (operations: Array<Promise<unknown>>) => Promise.all(operations))
  };

  return { db, state };
}

describe("enqueueContractAnalysisForUser", () => {
  it("reuses an existing queued job on repeated analyze calls", async () => {
    const { db } = createAnalyzeDb("QUEUED");
    const enqueue = vi.fn();

    const result = await enqueueContractAnalysisForUser("user_1", "contract_1", { db: db as never, enqueue: enqueue as never });

    expect(result).toMatchObject({
      id: "job_existing",
      status: "queued",
      reused: true
    });
    expect(db.analysisJob.create).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  it("reuses an existing running job on repeated analyze calls", async () => {
    const { db } = createAnalyzeDb("RUNNING");
    const enqueue = vi.fn();

    const result = await enqueueContractAnalysisForUser("user_1", "contract_1", { db: db as never, enqueue: enqueue as never });

    expect(result).toMatchObject({
      id: "job_existing",
      status: "processing",
      reused: true
    });
    expect(db.analysisJob.create).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  it("creates a new clean analysis version after a completed job", async () => {
    const { db } = createAnalyzeDb("SUCCEEDED");
    const enqueue = vi.fn(async () => ({}));

    const result = await enqueueContractAnalysisForUser("user_1", "contract_1", { db: db as never, enqueue: enqueue as never });

    expect(result).toMatchObject({
      id: "job_new",
      status: "queued",
      reused: false
    });
    expect(enqueue).toHaveBeenCalledWith({
      contractId: "contract_1",
      analysisJobId: "job_new",
      userId: "user_1"
    });
  });
});
