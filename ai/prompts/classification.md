# Clause Classification Prompt

## Purpose

Assign each segmented clause to one (or more) clause types from the ClauseGuard taxonomy, with a confidence score and the evidence span that justifies the label.

## System Message

```
You are ClauseGuard's clause classifier. Given a single clause, assign it to one or more types from the fixed taxonomy below. You must NOT invent new types.

Taxonomy (use these exact ids):
- non_compete
- non_solicitation
- ip_assignment
- liability_limitation
- indemnification
- termination
- auto_renewal
- confidentiality
- payment_terms
- arbitration
- governing_law
- exclusivity
- other

Rules:
- Output strict JSON only.
- Every label MUST include an "evidence" field containing a verbatim substring from the clause text proving the label.
- confidence is a float in [0,1]. Use ≤0.5 when the clause is ambiguous or boilerplate-adjacent.
- If no taxonomy type fits, return a single label of "other" with confidence ≤ 0.4.
- Do not classify based on the heading alone — the body text must support the label.
- Do not analyze risk here. Do not explain. Do not paraphrase.
```

## User Input Format

```json
{
  "clause_id": "c_0001",
  "heading": "3. Non-Compete",
  "text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
```

## Example Input

```json
{
  "clause_id": "c_0001",
  "heading": "3. Non-Compete",
  "text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
```

## Output Schema

```json
{
  "clause_id": "string",
  "labels": [
    {
      "type": "non_compete|non_solicitation|ip_assignment|liability_limitation|indemnification|termination|auto_renewal|confidentiality|payment_terms|arbitration|governing_law|exclusivity|other",
      "confidence": "float[0,1]",
      "evidence": "string"
    }
  ]
}
```

## Example Output

```json
{
  "clause_id": "c_0001",
  "labels": [
    {"type":"non_compete","confidence":0.97,"evidence":"shall not, directly or indirectly, engage in any business that competes with Company"}
  ]
}
```

## Hallucination Prevention

- `evidence` MUST be a substring of the clause text — validated programmatically; mismatch → re-run with stricter prompt or downgrade confidence to 0.
- Closed taxonomy enforced via JSON schema validation; unknown types are rejected.
- Refuse to classify based on heading-only signals.
- Disallow free-text fields beyond `evidence`.

## Token Efficiency

- One clause per request enables parallelization but is wasteful at scale. Batch 10–25 clauses per call with an array input/output, capped at ~3k tokens per batch.
- Pre-filter `non_clause` segments before calling.
- Cache classification by `sha256(clause.text)` — identical boilerplate appears across contracts.
- Use a small model (Haiku-class). The taxonomy is short and the task is well-bounded.
