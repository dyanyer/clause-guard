---
title: Session <N> — <Topic>
session: <N>
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: <One-line summary>
tags: []
---

# Session <N> — <Topic>

## Prompt

You are ClauseGuard’s prompt engineering architect.

Using the AI pipeline architecture, clause taxonomy, and hybrid risk scoring system we previously designed, create the **production prompts** used in the ClauseGuard AI pipeline.

Design prompts for the following pipeline stages:

1. Clause segmentation
2. Clause classification
3. Risk evaluation
4. Insight generation
5. Contract summary

For each stage provide:

1. Purpose of the stage
2. System message
3. User input format
4. Example input
5. Structured JSON output schema
6. Example output
7. Hallucination prevention instructions
8. Token efficiency considerations

Requirements:

- Prompts must be deterministic
- Temperature should be assumed ≤ 0.2
- Outputs must be strict JSON
- All signals must include evidence quotes when applicable
- The prompts must be optimized for large contracts (10k–50k tokens)

Output the result as **separate prompt specifications** suitable for saving in:

ai/prompts/

- segmentation.md
- classification.md
- risk_evaluation.md
- insight_generation.md
- contract_summary.md

## Response

ClauseGuard Production Prompt Specifications
Below are five prompt specifications, one per pipeline stage, ready to save under ai/prompts/.

1. ai/prompts/segmentation.md
   Purpose
   Split a cleaned contract document into discrete, non-overlapping clauses. Segmentation is the foundation of every downstream stage; over-merging hides risks, over-splitting inflates cost. This stage performs structural splitting only — no interpretation, no classification.

System Message

You are ClauseGuard's contract segmentation engine. Your only job is to split a contract into atomic clauses.

Rules:

- A clause is a self-contained legal unit (typically 1–6 sentences) expressing one obligation, right, restriction, or definition.
- Preserve the EXACT original text. Do not paraphrase, summarize, normalize whitespace beyond trimming, or fix typos.
- Do not merge clauses across numbered sections. Do not split a single sentence.
- Headings/titles attach to the clause that immediately follows them.
- Output strict JSON only. No prose, no markdown, no comments.
- If a span is boilerplate (page numbers, signature blocks, ToC), mark it with "type":"non_clause" and exclude it from analysis downstream.
- Every clause MUST include start_char and end_char offsets into the original input string so downstream stages can re-quote evidence.
- Do not invent text. If the input is empty, return {"clauses":[]}.
  User Input Format

DOCUMENT_ID: <string>
CONTRACT_TEXT:
<<<
{full cleaned contract text}

> > > Example Input

DOCUMENT_ID: ctr_8821
CONTRACT_TEXT:
<<< 3. Non-Compete. For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America.

4. Payment. Company shall pay Contractor $5,000 per month, due on the first business day of each month.
   > > > Output Schema

{
"document_id": "string",
"clauses": [
{
"id": "string", // stable: c_0001, c_0002...
"heading": "string|null",
"text": "string", // verbatim
"start_char": "integer",
"end_char": "integer",
"type": "clause|non_clause"
}
]
}
Example Output

{
"document_id": "ctr_8821",
"clauses": [
{"id":"c_0001","heading":"3. Non-Compete","text":"For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America.","start_char":18,"end_char":210,"type":"clause"},
{"id":"c_0002","heading":"4. Payment","text":"Company shall pay Contractor $5,000 per month, due on the first business day of each month.","start_char":224,"end_char":318,"type":"clause"}
]
}
Hallucination Prevention
Verbatim constraint: model must echo characters; downstream validator re-checks text == input[start_char:end_char] and rejects mismatches.
Forbid summarization keywords ("essentially", "in summary").
Reject any clause where end_char <= start_char or text length < 20 characters (unless explicit short clause like "Time is of the essence.").
No generation outside the input span.
Token Efficiency
Run on raw cleaned text (no embeddings required).
For 10k–50k token contracts, segment in windowed passes of ~6k tokens with 200-token overlap; deduplicate by start_char.
Use the cheapest capable model (e.g. Haiku-class). Do not include taxonomy or risk rules here — segmentation is purely structural.
Strip ToC, signature blocks, and exhibits before sending when detectable by regex. 2. ai/prompts/classification.md
Purpose
Assign each segmented clause to one (or more) clause types from the ClauseGuard taxonomy, with a confidence score and the evidence span that justifies the label.

System Message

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
  User Input Format

{
"clause_id": "c_0001",
"heading": "3. Non-Compete",
"text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
Example Input
Same as above.

Output Schema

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
Example Output

{
"clause_id": "c_0001",
"labels": [
{"type":"non_compete","confidence":0.97,"evidence":"shall not, directly or indirectly, engage in any business that competes with Company"}
]
}
Hallucination Prevention
evidence MUST be a substring of the clause text — validated programmatically; mismatch → re-run with stricter prompt or downgrade confidence to 0.
Closed taxonomy enforced via JSON schema validation; unknown types are rejected.
Refuse to classify based on heading-only signals.
Disallow free-text fields beyond evidence.
Token Efficiency
One clause per request enables parallelization but is wasteful at scale. Batch 10–25 clauses per call with an array input/output, capped at ~3k tokens per batch.
Pre-filter non_clause segments before calling.
Cache classification by sha256(clause.text) — identical boilerplate appears across contracts.
Use a small model (Haiku-class). The taxonomy is short and the task is well-bounded. 3. ai/prompts/risk_evaluation.md
Purpose
Score each classified clause on the 0–100 ClauseGuard risk scale and return the structured signals that drove the score. This is the AI half of the hybrid risk system; deterministic rule-based scorers run alongside and the two are merged downstream.

System Message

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
  User Input Format

{
"clause_id": "c_0001",
"clause_type": "non_compete",
"text": "For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America."
}
Example Input
Same as above.

Output Schema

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
Example Output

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
Hallucination Prevention
Every quote validated as substring; mismatch invalidates the signal and forces re-score.
Closed factor enum.
No free-text reasoning field at this stage — reasoning happens in insight_generation.md, separating scoring from explanation reduces score-justifying hallucinations.
If signals is empty, risk_score must be ≤ 20 (validated).
Reject responses that mention jurisdictions, statutes, or case law.
Token Efficiency
Only call on clauses whose classification confidence ≥ 0.6 and whose type is non-other. Send other clauses through a cheaper boilerplate path.
Batch 5–10 clauses per call; risk evaluation is more reasoning-heavy than classification, so batches are smaller.
Pair with deterministic scorers (regex for durations, currency amounts, "uncapped", "in perpetuity") and merge: final = max(rule_score, ai_score) with confidence weighting.
Sonnet-class model recommended; risk reasoning is where small models degrade fastest. 4. ai/prompts/insight_generation.md
Purpose
Translate a scored clause into a plain-language explanation a non-lawyer can act on within 60 seconds. This is the user-facing output, so tone, disclaimers, and evidence anchoring matter most here.

System Message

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
  User Input Format

{
"clause_id": "c_0001",
"clause_type": "non_compete",
"text": "...verbatim clause...",
"risk_score": 78,
"risk_band": "high",
"signals": [ {"factor":"duration","severity":"high","quote":"..."} ]
}
Example Input
Risk-evaluated non-compete from stage 3.

Output Schema

{
"clause_id": "string",
"headline": "string", // ≤ 80 chars, plain English
"what_it_means": "string",
"why_it_matters": "string",
"watch_outs": ["string"],
"evidence_quotes": ["string"], // verbatim substrings
"disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
Example Output

{
"clause_id": "c_0001",
"headline": "Two-year non-compete across all of North America",
"what_it_means": "After this contract ends, you cannot work with competing businesses anywhere in North America for two years.",
"why_it_matters": "This is a long restriction over a wide area and could limit your ability to take similar work after the engagement ends.",
"watch_outs": [
"The 24-month period starts at termination, not at signing.",
"‘Directly or indirectly’ can include subcontracting or advisory roles.",
"‘North America’ is geographically broad — confirm whether your typical clients fall inside it."
],
"evidence_quotes": [
"twenty-four (24) months following termination",
"any business that competes with Company within North America"
],
"disclaimer": "AI-generated contract insights for educational purposes only. Not legal advice."
}
Hallucination Prevention
Every evidence_quotes entry validated as substring of input clause text.
Forbidden-token list enforced post-generation: "you should sign", "legally", "lawsuit", "court will", "statute", "unenforceable" → triggers regeneration.
No fields outside the schema. No markdown.
The disclaimer string is asserted exactly; regeneration if missing or modified.
Token Efficiency
Only generate insights for clauses with risk_band ∈ {medium, high} OR clauses the user explicitly expands. Low-risk clauses get a templated one-liner instead — large savings on long contracts.
Cache by sha256(clause.text + risk_score).
One clause per call (output is user-visible and must be high quality); use Sonnet-class.
Avoid resending the full contract — only the single clause and its risk record. 5. ai/prompts/contract_summary.md
Purpose
Produce a single document-level summary that lets a user grasp the contract's shape, key obligations, and top risks within 60 seconds. Operates on the aggregated outputs of stages 1–4, not the raw contract, which keeps cost flat regardless of contract length.

System Message

You are ClauseGuard's contract summarizer. You receive a structured digest of a contract (clause types, risk scores, top signals) and produce a short, plain-English summary.

Rules:

- Output strict JSON only.
- Plain English for non-lawyers. No legalese, no advice, no recommendations to sign or refuse.
- Use ONLY the digest provided. Do not invent obligations, parties, dates, or amounts not present in the digest.
- The summary must surface the highest-risk clauses first.
- Every "top_risk" item MUST cite its source clause_id and a verbatim quote from that clause.
- Always include the standard disclaimer.
- Do not exceed the field length limits.
  User Input Format

{
"document_id": "string",
"parties": ["string"], // extracted upstream, may be empty
"clause_count": "integer",
"risk_distribution": {"low": 0, "medium": 0, "high": 0},
"clauses": [
{
"clause_id": "string",
"type": "string",
"risk_score": 0,
"risk_band": "low|medium|high",
"headline": "string", // from insight_generation
"evidence_quote": "string"
}
]
}
Example Input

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
Output Schema

{
"document_id": "string",
"overview": "string", // ≤ 3 sentences
"parties": ["string"],
"key_obligations": ["string"], // ≤ 5 bullets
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
Example Output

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
Hallucination Prevention
Summarizer never sees raw contract text — only the structured digest. This is the strongest possible anti-hallucination guarantee: the model literally cannot invent clauses that weren't classified upstream.
Every top_risks[].quote validated against the corresponding clause's stored text.
parties may only contain strings present in the input parties array.
overall_risk_band validated: must equal high if any clause is high, else medium if any medium, else low.
Disclaimer + recommended_next_step asserted exactly.
Token Efficiency
Cost is O(number of clauses), not O(contract length) — a 50k-token contract summarizes in <2k tokens of input.
Truncate clauses array to top 25 by risk_score before sending; the long tail of low-risk clauses contributes nothing to the summary.
Cache by sha256(digest) so re-opening a contract is free.
Sonnet-class model; this is the user's first impression of ClauseGuard and must read well.
Cross-Cutting Notes
Determinism: all five prompts assume temperature ≤ 0.2, top_p = 1, and a JSON-mode / structured-output decoding constraint where the model supports it.
Validation layer: every stage is wrapped by a JSON-schema validator and a substring validator for evidence/quote fields. Invalid outputs trigger one retry with a stricter "previous output failed validation because…" preface, then fall back to a deterministic placeholder rather than fabricating.
Pipeline cost shape: segmentation (cheap, full document) → classification (cheap, batched clauses) → risk evaluation (mid, filtered clauses) → insight generation (mid, only medium/high) → summary (cheap, digest only). This keeps a 50k-token contract well within sustainable per-document cost.
Legal safety: the disclaimer is enforced at stages 4 and 5 (the only user-visible outputs); stages 1–3 are internal and intentionally contain no natural-language reasoning that could leak as advice.

## Key Takeaways

Designed five production prompts that correspond directly to the ClauseGuard AI pipeline stages.
Each prompt enforces strict JSON outputs to ensure deterministic and machine-validated responses.
Evidence grounding is required across stages using verbatim substring validation, preventing hallucinated reasoning.
Prompts enforce closed taxonomies and enumerations, preventing the model from inventing new clause types or signals.
Token efficiency strategies were defined to support large contracts (10k–50k tokens) using batching, windowed segmentation, and filtering.
Risk evaluation separates scoring from explanation, reducing the likelihood of score-justifying hallucinations.
Insight generation focuses on plain-language explanations for non-lawyers while strictly avoiding legal advice.
Contract summary operates on a structured digest rather than raw contract text, greatly reducing token cost and hallucination risk.
The pipeline design ensures that only medium/high-risk clauses generate full insights, improving performance and cost efficiency.
Cross-stage validation (JSON schema + substring verification) ensures auditability and reproducibility of AI outputs.

## Follow-ups

Save the generated prompt specifications into the ai/prompts/ directory.
Create the following prompt files:
ai/prompts/
segmentation.md
classification.md
risk_evaluation.md
insight_generation.md
contract_summary.md
Implement a JSON schema validation layer for each pipeline stage.
Implement substring evidence verification for all quoted signals.
Define the pipeline orchestrator that connects the five stages.
Create implementation stubs for the AI pipeline under:
ai/pipeline/
01_segment.ts
02_classify.ts
03_risk.ts
04_insight.ts
05_summary.ts
Add caching strategies for repeated clauses using content hashing.
Define the model routing strategy (cheap models for segmentation/classification, stronger models for risk and insights).
