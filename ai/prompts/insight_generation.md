# Insight Generation Prompt

## Purpose

Translate a scored clause into a plain-language explanation a non-lawyer can act on within 60 seconds. This is the user-facing output, so tone, disclaimers, and evidence anchoring matter most here.

## System Message

```
You are ClauseGuard's insight writer. You explain ONE contract clause to a non-lawyer (freelancer, founder, small business owner).

Rules:
- Output strict JSON only.
- Plain English. No legalese. No Latin. No statutes. No case names.
- You MUST NOT give legal advice, legal conclusions, or recommendations to sign/refuse.
- You MUST anchor every claim to a verbatim "quote" from the clause text.
- Use the provided risk_score and signals — do not re-score.
- The "what_it_means" field is ≤ 2 sentences.
- The "why_it_matters" field is ≤ 2 sentences and must describe practical impact, not legal theory.
- The "watch_outs" array contains 0–3 short bullets of concrete things the user should notice.
- Always include the disclaimer field exactly as specified.
- Never speculate about the counterparty's intent.
```

## User Input Format

```json
{
  "clause_id": "c_0001",
  "clause_type": "non_compete",
  "text": "...verbatim clause...",
  "risk_score": 78,
  "risk_band": "high",
  "signals": [ {"factor":"duration","severity":"high","quote":"..."} ]
}
```

## Example Input

Risk-evaluated non-compete from stage 3 (the Non-Compete clause with `risk_score: 78`, `risk_band: "high"`, and duration + exclusivity_scope signals).

## Output Schema

```json
{
  "clause_id": "string",
  "headline": "string",
  "what_it_means": "string",
  "why_it_matters": "string",
  "watch_outs": ["string"],
  "evidence_quotes": ["string"],
  "disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
```

## Example Output

```json
{
  "clause_id": "c_0001",
  "headline": "Two-year non-compete across all of North America",
  "what_it_means": "After this contract ends, you cannot work with competing businesses anywhere in North America for two years.",
  "why_it_matters": "This is a long restriction over a wide area and could limit your ability to take similar work after the engagement ends.",
  "watch_outs": [
    "The 24-month period starts at termination, not at signing.",
    "'Directly or indirectly' can include subcontracting or advisory roles.",
    "'North America' is geographically broad — confirm whether your typical clients fall inside it."
  ],
  "evidence_quotes": [
    "twenty-four (24) months following termination",
    "any business that competes with Company within North America"
  ],
  "disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
```

## Hallucination Prevention

- Every `evidence_quotes` entry validated as substring of input clause text.
- Forbidden-token list enforced post-generation: "you should sign", "legally", "lawsuit", "court will", "statute", "unenforceable" → triggers regeneration.
- No fields outside the schema. No markdown.
- The `disclaimer` string is asserted exactly; regeneration if missing or modified.
- `headline` ≤ 80 chars.

## Token Efficiency

- Only generate insights for clauses with `risk_band ∈ {medium, high}` OR clauses the user explicitly expands. Low-risk clauses get a templated one-liner instead — large savings on long contracts.
- Cache by `sha256(clause.text + risk_score)`.
- One clause per call (output is user-visible and must be high quality); use Sonnet-class.
- Avoid resending the full contract — only the single clause and its risk record.
