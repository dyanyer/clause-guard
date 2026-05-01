import type { AnalysisResponse } from "@/lib/client/api";
import { normalizeRiskBand } from "@/lib/client/status";

export function getVisibleFindingCards(analysis: AnalysisResponse) {
  return analysis.findings.map((finding) => ({
    id: finding.id,
    clauseType: finding.clauseType.replace(/_/g, " ").toLowerCase(),
    riskLevel: normalizeRiskBand(finding.riskBand),
    confidence: finding.confidence,
    explanation: finding.explanation,
    quotedEvidence: finding.quotedText,
    attorneyReviewNotice: finding.attorneyReviewNotice
  }));
}
