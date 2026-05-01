import { ClauseType as PrismaClauseType, RiskBand as PrismaRiskBand } from "@prisma/client";
import { runDeterministicAnalysis } from "@ai/pipeline/deterministic-analysis";
import type { ClauseType, RiskBand } from "@ai/pipeline/types";
import { prisma } from "@/lib/db";
import type { AnalysisQueuePayload } from "@/lib/jobs/analysis-queue";
import { safeLogError } from "@/lib/logger/safe-log";
import { createContractObjectStorage, type ContractObjectStorage } from "@/lib/storage/object-storage";

type AnalysisProcessorDb = Pick<typeof prisma, "analysisJob" | "contract" | "clauseFinding">;

export type AnalysisProcessingResult = {
  status: "SUCCEEDED" | "FAILED";
  analysisJobId: string;
  findingsCreated: number;
};

export type AnalysisProcessorDependencies = {
  db?: AnalysisProcessorDb;
  storage?: ContractObjectStorage;
};

const prismaClauseTypeByPipelineType: Record<ClauseType, PrismaClauseType> = {
  non_compete: PrismaClauseType.NON_COMPETE,
  non_solicitation: PrismaClauseType.NON_SOLICITATION,
  ip_assignment: PrismaClauseType.IP_ASSIGNMENT,
  liability_limitation: PrismaClauseType.LIABILITY_LIMITATION,
  indemnification: PrismaClauseType.INDEMNIFICATION,
  termination: PrismaClauseType.TERMINATION,
  auto_renewal: PrismaClauseType.AUTO_RENEWAL,
  confidentiality: PrismaClauseType.CONFIDENTIALITY,
  payment_terms: PrismaClauseType.PAYMENT_TERMS,
  arbitration: PrismaClauseType.ARBITRATION,
  governing_law: PrismaClauseType.GOVERNING_LAW,
  exclusivity: PrismaClauseType.EXCLUSIVITY,
  other: PrismaClauseType.OTHER
};

const prismaRiskBandByPipelineBand: Record<RiskBand, PrismaRiskBand> = {
  low: PrismaRiskBand.LOW,
  medium: PrismaRiskBand.MEDIUM,
  high: PrismaRiskBand.HIGH
};

export async function processAnalysisJob(
  payload: AnalysisQueuePayload,
  dependencies: AnalysisProcessorDependencies = {}
): Promise<AnalysisProcessingResult> {
  const db = dependencies.db ?? prisma;
  const storage = dependencies.storage ?? createContractObjectStorage();
  const analysisJob = await db.analysisJob.findUnique({
    where: { id: payload.analysisJobId }
  });

  if (!analysisJob) {
    throw new Error("AnalysisJob not found");
  }

  if (analysisJob.contractId !== payload.contractId) {
    throw new Error("AnalysisJob contract mismatch");
  }

  await db.analysisJob.update({
    where: { id: payload.analysisJobId },
    data: {
      status: "RUNNING",
      startedAt: new Date(),
      errorCode: null,
      errorMessage: null
    }
  });

  try {
    const contract = await db.contract.findFirst({
      where: {
        id: payload.contractId,
        userId: payload.userId,
        deletedAt: null
      }
    });

    if (!contract) {
      throw new Error("Contract not found for analysis job");
    }

    const contractText = await storage.getDecryptedContractText(contract.storageBucket, contract.storageKey);
    const analysis = runDeterministicAnalysis({
      contractId: contract.id,
      text: contractText
    });

    await db.clauseFinding.deleteMany({
      where: { analysisJobId: payload.analysisJobId }
    });

    if (analysis.findings.length > 0) {
      await db.clauseFinding.createMany({
        data: analysis.findings.map((finding) => ({
          contractId: contract.id,
          analysisJobId: payload.analysisJobId,
          clauseId: finding.clauseId,
          clauseType: prismaClauseTypeByPipelineType[finding.clauseType],
          quotedText: finding.quotedText,
          riskScore: finding.riskScore,
          riskBand: prismaRiskBandByPipelineBand[finding.riskBand],
          confidence: finding.confidence,
          isLowConfidence: finding.isLowConfidence,
          explanation: finding.explanation,
          legalDisclaimer: finding.legalDisclaimer,
          attorneyReviewNotice: finding.attorneyReviewNotice ?? null,
          signals: finding.signals
        }))
      });
    }

    await db.analysisJob.update({
      where: { id: payload.analysisJobId },
      data: {
        status: "SUCCEEDED",
        completedAt: new Date(),
        errorCode: null,
        errorMessage: null
      }
    });

    await db.contract.update({
      where: { id: contract.id },
      data: { status: "ANALYZED" }
    });

    return {
      status: "SUCCEEDED",
      analysisJobId: payload.analysisJobId,
      findingsCreated: analysis.findings.length
    };
  } catch (error) {
    await markAnalysisFailed(db, payload.analysisJobId, payload.contractId, payload.userId, error);

    return {
      status: "FAILED",
      analysisJobId: payload.analysisJobId,
      findingsCreated: 0
    };
  }
}

async function markAnalysisFailed(db: AnalysisProcessorDb, analysisJobId: string, contractId: string, userId: string, error: unknown) {
  await db.analysisJob.update({
    where: { id: analysisJobId },
    data: {
      status: "FAILED",
      completedAt: new Date(),
      errorCode: getSafeErrorCode(error),
      errorMessage: "Analysis processing failed"
    }
  });

  await db.contract
    .updateMany({
      where: {
        id: contractId,
        userId,
        deletedAt: null
      },
      data: { status: "FAILED" }
    })
    .catch((contractUpdateError) => {
      safeLogError("analysis_failure_contract_status_update_failed", contractUpdateError);
    });
}

function getSafeErrorCode(error: unknown) {
  if (error instanceof Error && error.name) {
    return error.name.slice(0, 80);
  }

  return "AnalysisProcessingError";
}
