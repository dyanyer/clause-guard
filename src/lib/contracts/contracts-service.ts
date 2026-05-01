import { createHmac } from "node:crypto";
import { LEGAL_DISCLAIMER } from "@/lib/constants";
import { NotFoundError } from "@/lib/api/errors";
import type { ContractUploadRequest } from "@/lib/api/contracts-validation";
import { prisma } from "@/lib/db";
import { enqueueAnalysisJob } from "@/lib/jobs/analysis-queue";
import { safeLogError } from "@/lib/logger/safe-log";
import { getContractEncryptionKey } from "@/lib/storage/encryption";
import { createContractObjectStorage } from "@/lib/storage/object-storage";

type ListContractsInput = {
  userId: string;
  cursor?: string;
  limit: number;
};

type PublicAnalysisStatus = "not_started" | "queued" | "processing" | "completed" | "failed";

type DeleteContractDependencies = {
  db?: Pick<typeof prisma, "contract" | "clauseFinding" | "analysisJob" | "auditLog" | "$transaction">;
  storage?: ReturnType<typeof createContractObjectStorage>;
};

type EnqueueAnalysisDependencies = {
  db?: Pick<typeof prisma, "contract" | "analysisJob" | "auditLog" | "$transaction">;
  enqueue?: typeof enqueueAnalysisJob;
};

export async function createContractForUser(userId: string, input: ContractUploadRequest) {
  const text = input.plainText ?? "";
  const storage = createContractObjectStorage();
  const storedObject = await storage.putEncryptedContractText({
    userId,
    title: input.title,
    contentType: input.contentType,
    text
  });

  const contract = await prisma.contract
    .create({
      data: {
        userId,
        title: input.title,
        originalFileName: input.originalFileName,
        contentType: input.contentType,
        sizeBytes: storedObject.sizeBytes,
        storageBucket: storedObject.bucket,
        storageKey: storedObject.key,
        storageVersion: storedObject.versionId,
        textHash: hashText(text),
        status: "UPLOADED"
      }
    })
    .catch(async (error) => {
      await storage.deleteObject(storedObject.bucket, storedObject.key).catch((cleanupError) => {
        safeLogError("contract_upload_cleanup_failed", cleanupError);
      });

      throw error;
    });

  await prisma.auditLog.create({
    data: {
      userId,
      contractId: contract.id,
      action: "contract.created",
      metadata: {
        contentType: input.contentType,
        sizeBytes: storedObject.sizeBytes
      }
    }
  });

  return presentContract(contract);
}

export async function listContractsForUser(input: ListContractsInput) {
  const contracts = await prisma.contract.findMany({
    where: {
      userId: input.userId,
      deletedAt: null
    },
    orderBy: {
      createdAt: "desc"
    },
    take: input.limit + 1,
    ...(input.cursor
      ? {
          cursor: { id: input.cursor },
          skip: 1
        }
      : {})
  });

  const hasMore = contracts.length > input.limit;
  const page = hasMore ? contracts.slice(0, input.limit) : contracts;

  return {
    contracts: page.map(presentContract),
    nextCursor: hasMore ? page[page.length - 1]?.id : null
  };
}

export async function getContractForUser(userId: string, contractId: string) {
  const contract = await prisma.contract.findFirst({
    where: {
      id: contractId,
      userId,
      deletedAt: null
    },
    include: {
      analysisJobs: {
        orderBy: { createdAt: "desc" },
        take: 1
      },
      findings: {
        orderBy: [{ riskScore: "desc" }, { createdAt: "asc" }]
      }
    }
  });

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  return {
    ...presentContract(contract),
    latestAnalysisJob: contract.analysisJobs[0] ? presentAnalysisJob(contract.analysisJobs[0]) : null,
    findings: contract.findings.map(presentFinding)
  };
}

export async function deleteContractForUser(userId: string, contractId: string, dependencies: DeleteContractDependencies = {}) {
  const db = dependencies.db ?? prisma;
  const storage = dependencies.storage ?? createContractObjectStorage();
  const contract = await db.contract.findFirst({
    where: {
      id: contractId,
      userId,
      deletedAt: null
    }
  });

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  await storage.deleteObject(contract.storageBucket, contract.storageKey);

  await db.$transaction([
    db.clauseFinding.deleteMany({
      where: { contractId }
    }),
    db.analysisJob.deleteMany({
      where: { contractId }
    }),
    db.contract.update({
      where: { id: contractId },
      data: {
        title: "Deleted contract",
        originalFileName: null,
        contentType: "application/octet-stream",
        sizeBytes: 0,
        status: "DELETED",
        deletedAt: new Date(),
        textHash: null,
        storageBucket: "",
        storageKey: `deleted/${contractId}`,
        storageVersion: null
      }
    }),
    db.auditLog.create({
      data: {
        userId,
        contractId,
        action: "contract.deleted"
      }
    })
  ]);

  return { id: contractId, deleted: true };
}

export async function enqueueContractAnalysisForUser(userId: string, contractId: string, dependencies: EnqueueAnalysisDependencies = {}) {
  const db = dependencies.db ?? prisma;
  const enqueue = dependencies.enqueue ?? enqueueAnalysisJob;
  const contract = await db.contract.findFirst({
    where: {
      id: contractId,
      userId,
      deletedAt: null
    }
  });

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  const activeJob = await db.analysisJob.findFirst({
    where: {
      contractId,
      status: {
        in: ["QUEUED", "RUNNING"]
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  if (activeJob) {
    return {
      ...presentAnalysisJob(activeJob),
      reused: true
    };
  }

  const analysisJob = await db.analysisJob.create({
    data: {
      contractId,
      status: "QUEUED",
      provider: "deterministic",
      model: null
    }
  });

  try {
    await enqueue({
      contractId,
      analysisJobId: analysisJob.id,
      userId
    });

    await db.$transaction([
      db.contract.update({
        where: { id: contractId },
        data: { status: "PROCESSING" }
      }),
      db.auditLog.create({
        data: {
          userId,
          contractId,
          action: "analysis.queued",
          metadata: {
            analysisJobId: analysisJob.id
          }
        }
      })
    ]);
  } catch (error) {
    await db.analysisJob.update({
      where: { id: analysisJob.id },
      data: {
        status: "FAILED",
        errorCode: "queue_unavailable",
        errorMessage: "Analysis queue could not be reached"
      }
    });

    throw error;
  }

  return {
    ...presentAnalysisJob(analysisJob),
    reused: false
  };
}

type ContractAnalysisDb = Pick<typeof prisma, "contract" | "clauseFinding">;

export async function getContractAnalysisForUser(userId: string, contractId: string, db: ContractAnalysisDb = prisma) {
  const contract = await db.contract.findFirst({
    where: {
      id: contractId,
      userId,
      deletedAt: null
    },
    include: {
      analysisJobs: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  const latestAnalysisJob = contract.analysisJobs[0] ?? null;
  const findings =
    latestAnalysisJob?.status === "SUCCEEDED"
      ? await db.clauseFinding.findMany({
          where: {
            contractId: contract.id,
            analysisJobId: latestAnalysisJob.id
          },
          orderBy: [{ riskScore: "desc" }, { createdAt: "asc" }]
        })
      : [];

  return {
    contractId: contract.id,
    status: normalizeAnalysisStatus(latestAnalysisJob?.status),
    analysisJob: latestAnalysisJob ? presentAnalysisJob(latestAnalysisJob) : null,
    disclaimer: LEGAL_DISCLAIMER,
    findings: findings.map(presentFinding)
  };
}

function hashText(text: string) {
  return createHmac("sha256", getContractEncryptionKey()).update(text).digest("hex");
}

function presentContract(contract: {
  id: string;
  title: string;
  originalFileName: string | null;
  contentType: string;
  sizeBytes: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: contract.id,
    title: contract.title,
    originalFileName: contract.originalFileName,
    contentType: contract.contentType,
    sizeBytes: contract.sizeBytes,
    status: contract.status,
    createdAt: contract.createdAt.toISOString(),
    updatedAt: contract.updatedAt.toISOString()
  };
}

function presentAnalysisJob(job: {
  id: string;
  contractId: string;
  status: string;
  provider: string | null;
  model: string | null;
  queuedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
}) {
  return {
    id: job.id,
    contractId: job.contractId,
    status: normalizeAnalysisStatus(job.status),
    rawStatus: job.status,
    provider: job.provider,
    model: job.model,
    queuedAt: job.queuedAt.toISOString(),
    startedAt: job.startedAt?.toISOString() ?? null,
    completedAt: job.completedAt?.toISOString() ?? null
  };
}

function normalizeAnalysisStatus(status?: string | null): PublicAnalysisStatus {
  if (!status) {
    return "not_started";
  }

  if (status === "QUEUED") {
    return "queued";
  }

  if (status === "RUNNING") {
    return "processing";
  }

  if (status === "SUCCEEDED") {
    return "completed";
  }

  return "failed";
}

function presentFinding(finding: {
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
  attorneyReviewNotice?: string | null;
  signals: unknown;
}) {
  return {
    id: finding.id,
    clauseId: finding.clauseId,
    clauseType: finding.clauseType,
    quotedText: finding.quotedText,
    riskScore: finding.riskScore,
    riskBand: finding.riskBand,
    confidence: finding.confidence,
    isLowConfidence: finding.isLowConfidence,
    explanation: finding.explanation,
    legalDisclaimer: finding.legalDisclaimer,
    attorneyReviewNotice: finding.attorneyReviewNotice ?? null,
    signals: finding.signals ?? []
  };
}
