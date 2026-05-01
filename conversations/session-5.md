---
title: Session 5 — AI Pipeline Architecture
session: 5
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: Designed the complete AI processing pipeline including ingestion, clause segmentation, classification, risk scoring, and insight generation.
tags: [ai, architecture, pipeline]
---

# Session 5 — AI Pipeline Architecture

## Prompt

You are the AI Architect for ClauseGuard.

Using the documentation in docs/ (especially ai-system.md, product.md, and api-design.md), design the complete AI processing pipeline for ClauseGuard.

Focus on:

1. Contract ingestion flow
2. Text extraction
3. Clause segmentation
4. Clause classification
5. Risk detection
6. Insight generation
7. Summary generation

For each stage specify:

- Input
- Processing logic
- Prompt usage
- Output schema
- Possible failure cases

Also propose how the pipeline should be structured inside the ai/ folder.

Do not generate code. Only architecture and structured documentation.

## Response

ClauseGuard AI Processing Pipeline — Architecture
Disclaimer: ClauseGuard produces AI-generated contract insights for educational purposes only. It does not provide legal advice.

Pipeline Overview

Upload → Validate → Extract → Clean → Segment → Classify → Risk → Insight → Summary → Persist
Each stage is modular, independently testable, and asynchronous. Stages communicate via a typed PipelineContext object passed through a job queue. Failures at any stage are recoverable and logged without exposing contract content.

Stage 1 — Contract Ingestion
Field Description
Input userId, uploaded file (PDF / DOCX / image / pasted text), mimeType, fileSize
Processing Validate size (<10MB MVP), MIME type, virus scan, encrypt at rest, generate contractId, enqueue background job
Prompt Usage None (deterministic)
Output Schema { contractId, userId, storagePath, mimeType, status: "queued", createdAt }
Failures Unsupported format, file too large, corrupted upload, storage write failure, malware detected
Stage 2 — Text Extraction
Field Description
Input contractId, encrypted file reference
Processing Route by MIME type: PDF → pdf-parse; DOCX → mammoth; image/scanned PDF → OCR (Tesseract or cloud OCR); plain text → passthrough. Detect language. Preserve page/line offsets for later citation.
Prompt Usage None
Output Schema { contractId, rawText, language, pageMap: [{page, charStart, charEnd}], extractionMethod, ocrConfidence? }
Failures OCR low confidence (<60%), encrypted PDF, unsupported encoding, empty document, non-English text (MVP limitation)
Stage 3 — Text Cleaning & Normalization
Field Description
Input rawText, pageMap
Processing Remove headers/footers, normalize whitespace, fix OCR artifacts, dehyphenate line breaks, preserve clause numbering. Maintain offset map so cleaned text can be traced back to original positions (critical for citation).
Prompt Usage None
Output Schema { contractId, cleanedText, offsetMap }
Failures Offset map corruption, over-aggressive cleaning removing clause markers
Stage 4 — Clause Segmentation
Field Description
Input cleanedText, offsetMap
Processing Hybrid approach: (1) rule-based split on numbered sections, headings, and legal markers (e.g., "WHEREAS", "Section X"); (2) LLM fallback for unstructured contracts using a small/cheap model (Haiku) to identify clause boundaries. Output ordered list of clause candidates with original-document offsets.
Prompt Usage Segmentation prompt (only when rule-based fails). Asks model to return JSON array of {startChar, endChar} boundaries — never rewrites text.
Output Schema { contractId, clauses: [{ clauseId, text, startChar, endChar, page }] }
Failures Over-segmentation (sentence-level), under-segmentation (one giant block), misaligned offsets, hallucinated boundaries
Stage 5 — Clause Classification
Field Description
Input List of clause objects from Stage 4
Processing Batch clauses (5–10 per call) to a mid-tier model (Sonnet). Classify each into one of the 12 categories from CLAUDE.md (Non-compete, IP assignment, etc.) or Other. Cache by clause text hash to avoid re-classifying duplicates across contracts.
Prompt Usage Classification prompt requires: exact clause quote echoed back, single category label, confidence 0–1, and short justification. Structured JSON output enforced.
Output Schema { clauseId, category, confidence, justification }
Failures Hallucinated categories, low confidence (<0.5 → flag as Uncertain), JSON parse errors, model refusal
Stage 6 — Risk Detection & Scoring
Field Description
Input Classified clauses with category context
Processing Two-layer scoring: (1) rule-based heuristics per category (e.g., non-compete duration >2 years → +30 risk); (2) LLM evaluation for nuance using category-specific risk rubrics. Combine via weighted average. Map to bands: 0–30 Low / 31–70 Medium / 71–100 High.
Prompt Usage Per-category risk prompts containing the rubric (duration, scope, liability, ownership, termination, penalties) and requiring evidence quotes from the clause.
Output Schema { clauseId, riskScore, riskBand, riskFactors: [{factor, weight, evidence}], confidence }
Failures Hallucinated evidence not present in clause, score outside 0–100, missing rubric for new category, conflict between rule and LLM scores
Stage 7 — Insight (Explanation) Generation
Field Description
Input Clause + classification + risk
Processing Generate plain-language explanation tailored to non-lawyers. Each explanation must: quote the clause, explain in everyday language, list concrete implications, and recommend professional review when risk ≥ High.
Prompt Usage Insight prompt enforces: no legal conclusions, no "you should" directives, mandatory educational disclaimer, confidence score, evidence quote.
Output Schema { clauseId, plainExplanation, implications: [string], evidenceQuote, confidence, disclaimer }
Failures Legal-advice tone leakage, hallucinated implications, missing disclaimer, explanation not grounded in quoted text
Stage 8 — Contract Summary Generation
Field Description
Input All classified clauses, risk scores, and insights
Processing Aggregate-only (no re-reading full contract → cost control). Produce: contract type guess, parties (if extractable), top 3–5 risks, overall risk band, clause count by category.
Prompt Usage Summary prompt receives a structured digest of clauses (not raw text) to minimize tokens. Requires bullet-point output and overall disclaimer.
Output Schema { contractId, contractType, parties?, overallRiskBand, topRisks: [{clauseId, summary}], categoryCounts, executiveSummary, disclaimer }
Failures Over-generalization, missing high-risk clauses in top list, hallucinated parties, contradiction with per-clause scores
Cross-Cutting Concerns
Caching: SHA-256 hash of cleaned text → cached pipeline result. Per-clause cache for classification (huge savings on boilerplate).
Cost control: Haiku for segmentation, Sonnet for classification/risk/insight, batched calls, structured outputs to avoid retries.
Observability: Log stage timings, token usage, confidence distributions — never clause text.
Confidence propagation: Each stage emits confidence; final summary inherits the minimum across stages.
Failure policy: Stages fail soft where possible (e.g., low-confidence clauses marked Uncertain rather than aborting the pipeline).
Idempotency: Re-running a stage with the same input must produce the same output (deterministic prompts, temperature 0).
Proposed ai/ Folder Structure

/ai
/pipeline
orchestrator.ts # Stage runner, context passing, retries
context.ts # PipelineContext type
stages/
01_ingest.ts
02_extract.ts
03_clean.ts
04_segment.ts
05_classify.ts
06_risk.ts
07_insight.ts
08_summary.ts
/prompts
segmentation.md
classification.md
risk/
non_compete.md
ip_assignment.md
liability.md
... # one rubric per category
insight.md
summary.md
/extractors
pdf.ts
docx.ts
ocr.ts
text.ts
/rules
risk_heuristics.ts # rule-based scoring per category
clause_markers.ts # segmentation rules
/schemas
clause.ts
risk.ts
insight.ts
summary.ts # zod/JSON schemas for structured outputs
/cache
contract_cache.ts
clause_cache.ts
/models
client.ts # model selection (Haiku vs Sonnet)
cost_tracker.ts
/safety
disclaimers.ts
pii_redactor.ts # for logs
grounding_check.ts # verify quoted evidence exists in source
/tests
fixtures/ # synthetic contracts
stages/
Key design choices:

Stages are pure functions of (context) → context. The orchestrator handles persistence, retries, and queueing.
Prompts live in markdown, version-controlled separately from code so legal/product can review them without touching TypeScript.
Schemas are the contract between stages — every LLM output is validated before being passed forward.
safety/grounding_check.ts verifies every AI-quoted evidence string actually appears in the source text. This is the primary hallucination guardrail.
No business logic in /ai — the backend owns user accounts, billing, and storage. The AI service only consumes a contract reference and emits structured insights.
Open Questions to Resolve Before Implementation
Which OCR provider? (Tesseract = free but lower accuracy; cloud OCR = better but cost + privacy review needed)
Where does the job queue live — backend or AI service? (Recommend: backend owns queue, AI service is a stateless worker)
Self-hosted models vs API-only for MVP? (Recommend: API-only to ship faster; revisit at scale)
Retention policy for cached results across users — only cache per-user, or globally by hash? (Privacy implication: global caching could leak structural info between tenants)

## Key Takeaways

- Defined 8-stage AI processing pipeline
- Introduced PipelineContext architecture
- Proposed clause classification + risk scoring system
- Defined model usage strategy (Haiku vs Sonnet)
- Introduced grounding and hallucination safeguards
- Proposed AI folder architecture

## Follow-ups

- Define clause category taxonomy
- Design classification prompts
- Define risk scoring rubrics
- Design backend job orchestration
