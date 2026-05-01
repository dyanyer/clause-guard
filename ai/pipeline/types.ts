export const clauseTypes = [
  "non_compete",
  "non_solicitation",
  "ip_assignment",
  "liability_limitation",
  "indemnification",
  "termination",
  "auto_renewal",
  "confidentiality",
  "payment_terms",
  "arbitration",
  "governing_law",
  "exclusivity",
  "other"
] as const;

export const riskFactors = [
  "duration",
  "exclusivity_scope",
  "financial_liability",
  "ownership_transfer",
  "termination_conditions",
  "penalty_clauses"
] as const;

export type ClauseType = (typeof clauseTypes)[number];
export type RiskFactor = (typeof riskFactors)[number];
export type RiskBand = "low" | "medium" | "high";

export type TextExtractionInput = {
  contentType: string;
  bytes: Buffer;
  fileName?: string;
};

export type ExtractedContractText = {
  text: string;
  source: "pdf" | "docx" | "ocr" | "plain_text";
  warnings: string[];
};

export type ClauseSegment = {
  clauseId: string;
  heading?: string;
  text: string;
  startOffset?: number;
  endOffset?: number;
};

export type ClauseClassification = {
  clauseId: string;
  labels: Array<{
    type: ClauseType;
    confidence: number;
    evidence: string;
  }>;
};

export type RiskSignal = {
  factor: RiskFactor;
  severity: "low" | "medium" | "high";
  quote: string;
};

export type ClauseRiskEvaluation = {
  clauseId: string;
  clauseType: ClauseType;
  riskScore: number;
  riskBand: RiskBand;
  confidence: number;
  signals: RiskSignal[];
};
