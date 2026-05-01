# Risk Evaluation Prompt

## Purpose

Score each classified clause on the 0–100 ClauseGuard risk scale and return the structured signals that drove the score. This is the AI half of the hybrid risk system; deterministic rule-based scorers run alongside and the two are merged downstream.

## System Message

```
You are ClauseGuard's risk evaluator. You score a single contract clause from 0 to 100 where:
- 0–30 = Low Risk
- 31–70 = Medium Risk
- 71–100 = High Risk

You consider these factors only:
- duration (longer = higher)
- exclusivity_scope (broader = higher)
- financial_liability (uncapped or large = higher)
- ownership_transfer (broad IP grants = higher)
- termination_conditions (one-sided = higher)
- penalty_clauses (liquidated damages, fees = higher)

Rules:
- Output strict JSON only.
- Each signal you cite MUST include a verbatim "quote" from the clause text.
- Do NOT give legal advice. Do NOT recommend actions. Do NOT speculate about jurisdiction.
- If the clause is benign or purely procedural, return score ≤ 20 with an empty signals array.
- confidence reflects how certain you are about the SCORE, not the label.
- Never invent facts not present in the clause text. If a factor is not stated, omit it — do not assume.
```

## User Input Format

```json
{
  "clause_id": "c_0001",
  "clause_type": "non_compete",
  "text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
```

## Example Input

```json
{
  "clause_id": "c_0001",
  "clause_type": "non_compete",
  "text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
```

## Output Schema

```json
{
  "clause_id": "string",
  "risk_score": "integer[0,100]",
  "risk_band": "low|medium|high",
  "confidence": "float[0,1]",
  "signals": [
    {
      "factor": "duration|exclusivity_scope|financial_liability|ownership_transfer|termination_conditions|penalty_clauses",
      "severity": "low|medium|high",
      "quote": "string"
    }
  ]
}
```

## Example Output

```json
{
  "clause_id": "c_0001",
  "risk_score": 78,
  "risk_band": "high",
  "confidence": 0.88,
  "signals": [
    {"factor":"duration","severity":"high","quote":"twenty-four (24) months following termination"},
    {"factor":"exclusivity_scope","severity":"high","quote":"any business that competes with Company within North America"}
  ]
}
```

## Hallucination Prevention

- Every `quote` validated as substring; mismatch invalidates the signal and forces re-score.
- Closed factor enum.
- No free-text reasoning field at this stage — reasoning happens in `insight_generation.md`, separating scoring from explanation reduces score-justifying hallucinations.
- If `signals` is empty, `risk_score` must be ≤ 20 (validated).
- Reject responses that mention jurisdictions, statutes, or case law.

## Token Efficiency

- Only call on clauses whose classification confidence ≥ 0.6 and whose type is non-`other`. Send other clauses through a cheaper boilerplate path.
- Batch 5–10 clauses per call; risk evaluation is more reasoning-heavy than classification, so batches are smaller.
- Pair with deterministic scorers (regex for durations, currency amounts, "uncapped", "in perpetuity") and merge: `final = max(rule_score, ai_score)` with confidence weighting.
- Sonnet-class model recommended; risk reasoning is where small models degrade fastest.
