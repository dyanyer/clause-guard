import { z } from "zod";
import { HIGH_RISK_ATTORNEY_NOTICE, LEGAL_DISCLAIMER, LOW_CONFIDENCE_THRESHOLD } from "@/lib/constants";
import { clauseTypes, riskFactors } from "@ai/pipeline/types";

export const clauseTypeSchema = z.enum(clauseTypes);
export const riskBandSchema = z.enum(["low", "medium", "high"]);
export const riskFactorSchema = z.enum(riskFactors);

export const riskSignalSchema = z.object({
  factor: riskFactorSchema,
  severity: z.enum(["low", "medium", "high"]),
  quote: z.string().min(1)
});

export const clauseFindingResultSchema = z
  .object({
    clauseId: z.string().min(1),
    clauseType: clauseTypeSchema,
    quotedText: z.string().min(1),
    riskScore: z.number().int().min(0).max(100),
    riskBand: riskBandSchema,
    confidence: z.number().min(0).max(1),
    isLowConfidence: z.boolean(),
    explanation: z.string().min(1).max(900),
    legalDisclaimer: z.literal(LEGAL_DISCLAIMER),
    attorneyReviewNotice: z.string().optional(),
    signals: z.array(riskSignalSchema)
  })
  .superRefine((finding, context) => {
    const expectedBand = getExpectedRiskBand(finding.riskScore);

    if (finding.riskBand !== expectedBand) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["riskBand"],
        message: `riskBand must be ${expectedBand} for score ${finding.riskScore}`
      });
    }

    if (finding.riskBand === "high" && finding.attorneyReviewNotice !== HIGH_RISK_ATTORNEY_NOTICE) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["attorneyReviewNotice"],
        message: "high-risk findings must include the attorney review notice"
      });
    }

    if (finding.isLowConfidence !== (finding.confidence < LOW_CONFIDENCE_THRESHOLD)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isLowConfidence"],
        message: `isLowConfidence must match confidence < ${LOW_CONFIDENCE_THRESHOLD}`
      });
    }

    finding.signals.forEach((signal, index) => {
      if (!finding.quotedText.includes(signal.quote)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["signals", index, "quote"],
          message: "signal quote must be a verbatim substring of quotedText"
        });
      }
    });
  });

export const analysisResultSchema = z.object({
  contractId: z.string().min(1),
  disclaimer: z.literal(LEGAL_DISCLAIMER),
  summary: z.array(z.string().min(1)).max(5),
  findings: z.array(clauseFindingResultSchema)
});

function getExpectedRiskBand(score: number) {
  if (score <= 30) {
    return "low";
  }

  if (score <= 70) {
    return "medium";
  }

  return "high";
}
