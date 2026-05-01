import { describe, expect, it } from "vitest";
import { getRiskBand, scoreClauseRisk } from "@ai/pipeline/risk-scoring";

describe("risk scoring", () => {
  it("maps risk score bands correctly", () => {
    expect(getRiskBand(0)).toBe("low");
    expect(getRiskBand(30)).toBe("low");
    expect(getRiskBand(31)).toBe("medium");
    expect(getRiskBand(70)).toBe("medium");
    expect(getRiskBand(71)).toBe("high");
    expect(getRiskBand(100)).toBe("high");
  });

  it("scores broad long-duration non-competes as high risk", () => {
    const evaluation = scoreClauseRisk({
      clauseId: "c_0001",
      clauseType: "non_compete",
      classificationConfidence: 0.9,
      text: "For twenty-four months after termination, Contractor shall not engage in any business that competes with Company within North America."
    });

    expect(evaluation.riskBand).toBe("high");
    expect(evaluation.riskScore).toBeGreaterThanOrEqual(71);
    expect(evaluation.signals.map((signal) => signal.factor)).toContain("duration");
    expect(evaluation.signals.map((signal) => signal.factor)).toContain("exclusivity_scope");
  });

  it("keeps ordinary confidentiality language in a lower risk band", () => {
    const evaluation = scoreClauseRisk({
      clauseId: "c_0002",
      clauseType: "confidentiality",
      classificationConfidence: 0.8,
      text: "The parties will keep proprietary information confidential during the term of this agreement."
    });

    expect(evaluation.riskBand).toBe("low");
    expect(evaluation.signals).toHaveLength(0);
  });
});
