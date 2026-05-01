import { HIGH_RISK_ATTORNEY_NOTICE, LEGAL_DISCLAIMER, LOW_CONFIDENCE_THRESHOLD } from "@/lib/constants";
import type { ClauseRiskEvaluation } from "@ai/pipeline/types";

export function generatePlainEnglishExplanation(evaluation: ClauseRiskEvaluation) {
  const strongestSignal = evaluation.signals[0];
  const baseExplanation = strongestSignal
    ? `This clause is flagged because it mentions "${strongestSignal.quote}", which affects ${strongestSignal.factor.replace(/_/g, " ")}.`
    : "This clause did not match the current high-risk rule signals, so it is labeled lower risk by the current scoring rules.";

  return {
    clauseId: evaluation.clauseId,
    explanation: baseExplanation,
    legalDisclaimer: LEGAL_DISCLAIMER,
    isLowConfidence: evaluation.confidence < LOW_CONFIDENCE_THRESHOLD,
    attorneyReviewNotice: evaluation.riskBand === "high" ? HIGH_RISK_ATTORNEY_NOTICE : undefined
  };
}
