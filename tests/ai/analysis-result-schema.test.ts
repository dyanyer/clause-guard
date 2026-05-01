import { describe, expect, it } from "vitest";
import { HIGH_RISK_ATTORNEY_NOTICE, LEGAL_DISCLAIMER } from "@/lib/constants";
import { analysisResultSchema } from "@ai/pipeline/schemas";

describe("analysisResultSchema", () => {
  it("accepts clause findings with disclaimer, confidence, and high-risk notice", () => {
    const result = analysisResultSchema.parse({
      contractId: "contract_1",
      disclaimer: LEGAL_DISCLAIMER,
      summary: ["One high-risk non-compete clause was detected."],
      findings: [
        {
          clauseId: "c_0001",
          clauseType: "non_compete",
          quotedText: "Contractor shall not compete for twenty-four months.",
          riskScore: 82,
          riskBand: "high",
          confidence: 0.88,
          isLowConfidence: false,
          explanation: "This clause may need attention because it limits future work.",
          legalDisclaimer: LEGAL_DISCLAIMER,
          attorneyReviewNotice: HIGH_RISK_ATTORNEY_NOTICE,
          signals: [
            {
              factor: "duration",
              severity: "high",
              quote: "twenty-four months"
            }
          ]
        }
      ]
    });

    expect(result.findings[0]?.riskBand).toBe("high");
  });

  it("rejects findings without the educational-only legal disclaimer", () => {
    expect(() =>
      analysisResultSchema.parse({
        contractId: "contract_1",
        disclaimer: "Not the approved disclaimer.",
        summary: [],
        findings: []
      })
    ).toThrow();
  });

  it("rejects mismatched risk score and risk band", () => {
    expect(() =>
      analysisResultSchema.parse({
        contractId: "contract_1",
        disclaimer: LEGAL_DISCLAIMER,
        summary: [],
        findings: [
          {
            clauseId: "c_0001",
            clauseType: "payment_terms",
            quotedText: "Client will pay within 30 days.",
            riskScore: 12,
            riskBand: "high",
            confidence: 0.9,
            isLowConfidence: false,
            explanation: "Payment timing is stated clearly.",
            legalDisclaimer: LEGAL_DISCLAIMER,
            signals: []
          }
        ]
      })
    ).toThrow(/riskBand must be low/);
  });

  it("rejects signal quotes that are not grounded in the quoted text", () => {
    expect(() =>
      analysisResultSchema.parse({
        contractId: "contract_1",
        disclaimer: LEGAL_DISCLAIMER,
        summary: [],
        findings: [
          {
            clauseId: "c_0001",
            clauseType: "non_compete",
            quotedText: "Contractor shall not compete for twenty-four months.",
            riskScore: 82,
            riskBand: "high",
            confidence: 0.88,
            isLowConfidence: false,
            explanation: "This clause is flagged because it limits future work.",
            legalDisclaimer: LEGAL_DISCLAIMER,
            attorneyReviewNotice: HIGH_RISK_ATTORNEY_NOTICE,
            signals: [
              {
                factor: "duration",
                severity: "high",
                quote: "five years"
              }
            ]
          }
        ]
      })
    ).toThrow(/verbatim substring/);
  });

  it("rejects low-confidence flags that do not match the confidence score", () => {
    expect(() =>
      analysisResultSchema.parse({
        contractId: "contract_1",
        disclaimer: LEGAL_DISCLAIMER,
        summary: [],
        findings: [
          {
            clauseId: "c_0001",
            clauseType: "payment_terms",
            quotedText: "Client will pay within 30 days.",
            riskScore: 12,
            riskBand: "low",
            confidence: 0.4,
            isLowConfidence: false,
            explanation: "Payment timing is stated clearly.",
            legalDisclaimer: LEGAL_DISCLAIMER,
            signals: []
          }
        ]
      })
    ).toThrow(/isLowConfidence/);
  });
});
