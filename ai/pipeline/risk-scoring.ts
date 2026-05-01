import type { ClauseRiskEvaluation, ClauseType, RiskBand, RiskFactor, RiskSignal } from "@ai/pipeline/types";

type RiskInput = {
  clauseId: string;
  clauseType: ClauseType;
  text: string;
  classificationConfidence?: number;
};

type SignalMatch = {
  factor: RiskFactor;
  severity: RiskSignal["severity"];
  pattern: RegExp;
};

const signalMatches: SignalMatch[] = [
  { factor: "duration", severity: "high", pattern: /\b(?:twenty-four|24)\s*(?:\(\d+\)\s*)?months?\b|\b(?:two|2)\s+years?\b/i },
  { factor: "duration", severity: "medium", pattern: /\b(?:twelve|12)\s*(?:\(\d+\)\s*)?months?\b|\b(?:one|1)\s+year\b/i },
  { factor: "exclusivity_scope", severity: "high", pattern: /\b(any business that competes|worldwide|north america|all customers)\b/i },
  { factor: "exclusivity_scope", severity: "medium", pattern: /\b(exclusive|sole provider|competing business)\b/i },
  { factor: "financial_liability", severity: "high", pattern: /\b(uncapped liability|unlimited liability|liable for all damages)\b/i },
  { factor: "financial_liability", severity: "medium", pattern: /\b(liability shall not exceed|cap(?:ped)? at|damages)\b/i },
  { factor: "ownership_transfer", severity: "high", pattern: /\b(assigns? all right, title and interest|in perpetuity|all work product)\b/i },
  { factor: "ownership_transfer", severity: "medium", pattern: /\b(intellectual property|work product|exclusive license)\b/i },
  { factor: "termination_conditions", severity: "high", pattern: /\b(terminate .*sole discretion|without notice|immediately terminate)\b/i },
  { factor: "termination_conditions", severity: "medium", pattern: /\b(without cause|termination fee|early termination)\b/i },
  { factor: "penalty_clauses", severity: "high", pattern: /\b(liquidated damages|penalty|forfeit)\b/i }
];

const highBiasClauseTypes = new Set<ClauseType>(["non_compete", "ip_assignment", "indemnification", "exclusivity"]);
const mediumBiasClauseTypes = new Set<ClauseType>(["non_solicitation", "liability_limitation", "auto_renewal", "arbitration"]);

export function scoreClauseRisk(input: RiskInput): ClauseRiskEvaluation {
  const signals = findRiskSignals(input.text);
  const signalScore = signals.reduce((score, signal) => score + severityWeight(signal.severity), 0);
  const biasScore = highBiasClauseTypes.has(input.clauseType) ? 22 : mediumBiasClauseTypes.has(input.clauseType) ? 12 : 4;
  const confidence = Math.min(input.classificationConfidence ?? 0.7, signals.length > 0 ? 0.86 : 0.65);
  const riskScore = Math.min(100, Math.max(0, 8 + biasScore + signalScore));

  return {
    clauseId: input.clauseId,
    clauseType: input.clauseType,
    riskScore,
    riskBand: getRiskBand(riskScore),
    confidence,
    signals
  };
}

export function getRiskBand(score: number): RiskBand {
  if (score <= 30) {
    return "low";
  }

  if (score <= 70) {
    return "medium";
  }

  return "high";
}

function findRiskSignals(text: string): RiskSignal[] {
  const seen = new Set<string>();
  const signals: RiskSignal[] = [];

  for (const candidate of signalMatches) {
    const match = text.match(candidate.pattern);

    if (!match?.[0]) {
      continue;
    }

    const key = `${candidate.factor}:${candidate.severity}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    signals.push({
      factor: candidate.factor,
      severity: candidate.severity,
      quote: match[0]
    });
  }

  return signals;
}

function severityWeight(severity: RiskSignal["severity"]) {
  if (severity === "high") {
    return 26;
  }

  if (severity === "medium") {
    return 16;
  }

  return 8;
}
