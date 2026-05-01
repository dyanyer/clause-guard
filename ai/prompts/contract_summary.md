# Contract Summary Prompt

## Purpose

Produce a single document-level summary that lets a user grasp the contract's shape, key obligations, and top risks within 60 seconds. Operates on the aggregated outputs of stages 1–4, not the raw contract, which keeps cost flat regardless of contract length.

## System Message

```
You are ClauseGuard's contract summarizer. You receive a structured digest of a contract (clause types, risk scores, top signals) and produce a short, plain-English summary.

Rules:
- Output strict JSON only.
- Plain English for non-lawyers. No legalese, no advice, no recommendations to sign or refuse.
- Use ONLY the digest provided. Do not invent obligations, parties, dates, or amounts not present in the digest.
- The summary must surface the highest-risk clauses first.
- Every "top_risk" item MUST cite its source clause_id and a verbatim quote from that clause.
- Always include the standard disclaimer.
- Do not exceed the field length limits.
```

## User Input Format

```json
{
  "document_id": "string",
  "parties": ["string"],
  "clause_count": "integer",
  "risk_distribution": {"low": 0, "medium": 0, "high": 0},
  "clauses": [
    {
      "clause_id": "string",
      "type": "string",
      "risk_score": 0,
      "risk_band": "low|medium|high",
      "headline": "string",
      "evidence_quote": "string"
    }
  ]
}
```

## Example Input

```json
{
  "document_id": "ctr_8821",
  "parties": ["Acme Co.", "Jane Doe (Contractor)"],
  "clause_count": 14,
  "risk_distribution": {"low": 9, "medium": 3, "high": 2},
  "clauses": [
    {"clause_id":"c_0001","type":"non_compete","risk_score":78,"risk_band":"high","headline":"Two-year non-compete across all of North America","evidence_quote":"twenty-four (24) months following termination"},
    {"clause_id":"c_0007","type":"ip_assignment","risk_score":74,"risk_band":"high","headline":"All work product assigned to Company","evidence_quote":"hereby assigns all right, title and interest"}
  ]
}
```

## Output Schema

```json
{
  "document_id": "string",
  "overview": "string",
  "parties": ["string"],
  "key_obligations": ["string"],
  "top_risks": [
    {
      "clause_id": "string",
      "risk_band": "low|medium|high",
      "headline": "string",
      "quote": "string"
    }
  ],
  "overall_risk_band": "low|medium|high",
  "recommended_next_step": "Consider professional legal review before signing.",
  "disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
```

## Example Output

```json
{
  "document_id": "ctr_8821",
  "overview": "An independent contractor agreement between Acme Co. and Jane Doe with monthly payment terms, broad IP assignment, and a long post-termination non-compete.",
  "parties": ["Acme Co.", "Jane Doe (Contractor)"],
  "key_obligations": [
    "Contractor delivers services to Acme Co.",
    "Acme pays $5,000 monthly on the first business day.",
    "Contractor assigns all work product to Acme.",
    "Contractor is restricted from competing for 24 months post-termination."
  ],
  "top_risks": [
    {"clause_id":"c_0001","risk_band":"high","headline":"Two-year non-compete across all of North America","quote":"twenty-four (24) months following termination"},
    {"clause_id":"c_0007","risk_band":"high","headline":"All work product assigned to Company","quote":"hereby assigns all right, title and interest"}
  ],
  "overall_risk_band": "high",
  "recommended_next_step": "Consider professional legal review before signing.",
  "disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
```

## Hallucination Prevention

- Summarizer never sees raw contract text — only the structured digest. This is the strongest possible anti-hallucination guarantee: the model literally cannot invent clauses that weren't classified upstream.
- Every `top_risks[].quote` validated against the corresponding clause's stored text.
- `parties` may only contain strings present in the input `parties` array.
- `overall_risk_band` validated: must equal `high` if any clause is high, else `medium` if any medium, else `low`.
- `overview` ≤ 3 sentences; `key_obligations` ≤ 5 bullets.
- `disclaimer` + `recommended_next_step` asserted exactly.

## Token Efficiency

- Cost is O(number of clauses), not O(contract length) — a 50k-token contract summarizes in <2k tokens of input.
- Truncate `clauses` array to top 25 by `risk_score` before sending; the long tail of low-risk clauses contributes nothing to the summary.
- Cache by `sha256(digest)` so re-opening a contract is free.
- Sonnet-class model; this is the user's first impression of ClauseGuard and must read well.
