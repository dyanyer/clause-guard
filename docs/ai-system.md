---
title: AI System Design
description: AI pipeline, clause taxonomy, risk scoring model, and accuracy safeguards for ClauseGuard.
category: ai
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [ai, pipeline, risk-scoring, safeguards]
source_sessions: [1, 2]
---

# AI System Design

## Summary

ClauseGuard's AI system converts raw contract files into structured, explainable insights. Session 1 defined a pragmatic, non-cutting-edge approach: foundation LLMs with strict structured output, rule-based pre-processing, caching by document hash, and mandatory accuracy safeguards (quoted evidence + confidence scores) to contain hallucination risk.

## Details

### 9-stage AI pipeline (canonical, from Session 1 & CLAUDE.md)
1. Contract upload
2. File validation
3. Text extraction (PDF parsers + Tesseract / AWS Textract for OCR)
4. Text cleaning
5. Clause segmentation (rules first, LLM fallback)
6. Clause classification (foundation LLM with JSON schema output)
7. Risk analysis (LLM with few-shot examples + rubric)
8. Explanation generation (LLM, strict prompt — quote clause, plain English, ≤3 sentences)
9. Contract summary generation (3–5 bullet TL;DR)

Each stage is modular so it can be swapped independently.

### Model strategy
- Start with Claude Sonnet 4.6 (or equivalent) for quality.
- Route simple clauses to Claude Haiku 4.5 for cost savings.
- **Do not** train custom models in MVP.
- Target per-analysis cost: **$0.05–$0.15**.

### Clause taxonomy
The classifier must detect the following clause types (from CLAUDE.md + Session 1):
- Non-compete
- Non-solicitation
- Intellectual property assignment
- Liability limitation
- Indemnification
- Termination rights
- Auto-renewal
- Confidentiality
- Payment terms
- Arbitration
- Governing law
- Exclusivity

Each detected clause must include: clause type, clause text, risk score, explanation, confidence score.

### Risk scoring model
Score range: **0–100**
- 0–30 → Low Risk
- 31–70 → Medium Risk
- 71–100 → High Risk

Risk factors considered: duration, exclusivity scope, financial liability, ownership transfer, termination conditions, penalty clauses.

### Accuracy safeguards (non-negotiable)
- Every insight must **quote the exact clause text** from the document.
- Every insight must include a **confidence score**.
- Low-confidence results must be explicitly flagged in the UI.
- Every response must carry the legal disclaimer.
- High-risk clauses must recommend "consult a lawyer."
- Target hallucination rate: **<2%** (insights not grounded in quoted text).

### Cost control strategy
- Cache by document hash — same contract → same result.
- Route by complexity — small model first, big model only when needed.
- Analyze only detected clauses, not the whole document.
- Batch OCR/extraction separately from LLM calls.
- Soft rate limits on the free tier.

### Quality targets (Session 1 KPIs)
- Clause classification accuracy ≥ 90% vs. human review of sample.
- User "helpful" rating per insight ≥ 80%.
- Low-confidence flag precision ≥ 70%.

## Open Questions
- What corpus will be used to calibrate the risk-scoring rubric?
- How will benchmark data ("typical duration for a freelance non-compete") be sourced?
- Which OCR provider best handles mobile-captured, skewed, shadowed contract photos?
