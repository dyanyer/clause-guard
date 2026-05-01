import { describe, expect, it, vi } from "vitest";
import { deleteContractForUser } from "@/lib/contracts/contracts-service";

describe("deleteContractForUser", () => {
  it("deletes findings and jobs while scrubbing contract metadata", async () => {
    const state = {
      findings: [{ id: "finding_1", contractId: "contract_1" }],
      jobs: [{ id: "job_1", contractId: "contract_1" }],
      contract: {
        id: "contract_1",
        userId: "user_1",
        title: "Sensitive Contract",
        originalFileName: "sensitive.txt",
        contentType: "text/plain",
        sizeBytes: 123,
        storageBucket: "bucket",
        storageKey: "key",
        storageVersion: null,
        textHash: "hash",
        deletedAt: null
      }
    };
    const db = {
      contract: {
        findFirst: vi.fn(async () => state.contract),
        update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
          Object.assign(state.contract, data);
          return state.contract;
        })
      },
      clauseFinding: {
        deleteMany: vi.fn(async ({ where }: { where: { contractId: string } }) => {
          state.findings = state.findings.filter((finding) => finding.contractId !== where.contractId);
          return { count: 1 };
        })
      },
      analysisJob: {
        deleteMany: vi.fn(async ({ where }: { where: { contractId: string } }) => {
          state.jobs = state.jobs.filter((job) => job.contractId !== where.contractId);
          return { count: 1 };
        })
      },
      auditLog: {
        create: vi.fn(async () => ({}))
      },
      $transaction: vi.fn(async (operations: Array<Promise<unknown>>) => Promise.all(operations))
    };
    const storage = {
      putEncryptedContractText: vi.fn(),
      getDecryptedContractText: vi.fn(),
      deleteObject: vi.fn(async () => undefined)
    };

    await deleteContractForUser("user_1", "contract_1", { db: db as never, storage });

    expect(storage.deleteObject).toHaveBeenCalledWith("bucket", "key");
    expect(state.findings).toEqual([]);
    expect(state.jobs).toEqual([]);
    expect(state.contract).toMatchObject({
      title: "Deleted contract",
      originalFileName: null,
      contentType: "application/octet-stream",
      sizeBytes: 0,
      storageBucket: "",
      storageKey: "deleted/contract_1",
      textHash: null
    });
    expect(state.contract.deletedAt).toBeInstanceOf(Date);
  });
});
