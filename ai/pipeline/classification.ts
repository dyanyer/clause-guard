import type { ClauseClassification, ClauseSegment, ClauseType } from "@ai/pipeline/types";

const classifierPatterns: Array<{ type: ClauseType; pattern: RegExp }> = [
  { type: "non_compete", pattern: /\b(non-compete|competes? with|competitive business)\b/i },
  { type: "non_solicitation", pattern: /\b(non-solicit|solicit employees|solicit clients|solicit customers)\b/i },
  { type: "ip_assignment", pattern: /\b(intellectual property|work product|assigns? all right|right, title and interest)\b/i },
  { type: "liability_limitation", pattern: /\b(limit(?:ation)? of liability|liability shall not exceed|cap on liability)\b/i },
  { type: "indemnification", pattern: /\b(indemnify|indemnification|hold harmless)\b/i },
  { type: "termination", pattern: /\b(terminate|termination|without cause|for cause)\b/i },
  { type: "auto_renewal", pattern: /\b(auto-renew|automatic renewal|renew automatically)\b/i },
  { type: "confidentiality", pattern: /\b(confidential|non-disclosure|proprietary information)\b/i },
  { type: "payment_terms", pattern: /\b(payment|invoice|net \d+|fees? due)\b/i },
  { type: "arbitration", pattern: /\b(arbitration|arbitrate|binding arbitration)\b/i },
  { type: "governing_law", pattern: /\b(governed by|governing law|laws of)\b/i },
  { type: "exclusivity", pattern: /\b(exclusive|exclusivity|sole provider)\b/i }
];

export interface ClauseClassifier {
  classify(segment: ClauseSegment): Promise<ClauseClassification>;
}

export class RuleBasedClauseClassifier implements ClauseClassifier {
  async classify(segment: ClauseSegment): Promise<ClauseClassification> {
    return classifyClauseWithRules(segment);
  }
}

export function classifyClauseWithRules(segment: ClauseSegment): ClauseClassification {
  const labels = classifierPatterns
    .map(({ type, pattern }) => {
      const match = segment.text.match(pattern);

      if (!match?.[0]) {
        return null;
      }

      return {
        type,
        confidence: 0.72,
        evidence: match[0]
      };
    })
    .filter((label): label is NonNullable<typeof label> => Boolean(label));

  return {
    clauseId: segment.clauseId,
    labels:
      labels.length > 0
        ? labels
        : [
            {
              type: "other",
              confidence: 0.35,
              evidence: segment.text.slice(0, 120)
            }
          ]
  };
}
