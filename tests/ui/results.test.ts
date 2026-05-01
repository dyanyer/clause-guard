import { describe, expect, it } from "vitest";
import { LEGAL_DISCLAIMER } from "@/lib/constants";
import { getVisibleFindingCards } from "@/lib/client/results";
import type { AnalysisResponse } from "@/lib/client/api";

describe("result display mapping", () => {
  it("does not include raw full contract text in visible finding cards", () => {
    const rawFullContractText = "FULL RAW CONTRACT TEXT SHOULD NOT APPEAR";
    const analysis = {
      contractId: "contract_1",
      status: "completed",
      analysisJob: null,
      disclaimer: LEGAL_DISCLAIMER,
      plainText: rawFullContractText,
      findings: [
        {
          id: "finding_1",
          clauseId: "c_0001",
          clauseType: "NON_COMPETE",
          quotedText: "For twenty-four months after termination...",
          riskScore: 78,
          riskBand: "HIGH",
          confidence: 0.86,
          isLowConfidence: false,
          explanation: "This clause is flagged because it mentions a long duration.",
          legalDisclaimer: LEGAL_DISCLAIMER,
          attorneyReviewNotice: "Consider consulting a qualified attorney before acting on it.",
          signals: []
        }
      ]
    } as AnalysisResponse & { plainText: string };

    const cards = getVisibleFindingCards(analysis);

    expect(cards).toHaveLength(1);
    expect(JSON.stringify(cards)).not.toContain(rawFullContractText);
    expect(cards[0]?.quotedEvidence).toContain("twenty-four months");
  });
});
