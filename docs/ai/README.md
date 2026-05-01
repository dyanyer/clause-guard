---
title: AI Docs
description: Index of canonical AI documentation — pipeline, clause taxonomy, risk scoring, prompts, and safeguards.
category: ai
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [ai, index, pipeline, prompts, safeguards]
source_sessions: [1, 2]
---

# AI Docs

## Summary

This folder holds canonical AI documentation. Session 1 defined the 9-stage pipeline, the clause taxonomy, the 0–100 risk-scoring model, prompt-design rules, and the non-negotiable accuracy safeguards. Session 2 proposed splitting these into `pipeline.md`, `clause-categories.md`, `risk-scoring.md`, `prompt-design.md`, and `accuracy-safeguards.md`. Until those exist, the consolidated content lives in `docs/ai-system.md` and `docs/ai-prompts.md`.

## Details

### 9-stage pipeline (Session 1)
Upload → validation → text extraction → cleaning → segmentation → classification → risk analysis → explanation → summary.

### Clause taxonomy (12 types)
Non-compete, non-solicitation, IP assignment, liability limitation, indemnification, termination, auto-renewal, confidentiality, payment terms, arbitration, governing law, exclusivity.

### Risk scoring
0–30 Low · 31–70 Medium · 71–100 High. Factors: duration, exclusivity scope, financial liability, ownership transfer, termination conditions, penalty clauses.

### Prompt-design rules
Reference exact clause text · require evidence · avoid speculation · structured JSON output · include confidence scores.

### Accuracy safeguards
Quote the clause · report confidence · flag low confidence · always include disclaimer · recommend legal review for high-risk clauses · target hallucination rate < 2%.

### Model routing
Claude Sonnet 4.6 for quality; Claude Haiku 4.5 for cheap classification. No custom model training in MVP. Per-analysis cost target: $0.05–$0.15.

### Planned file structure (Session 2)
- `pipeline.md`
- `clause-categories.md`
- `risk-scoring.md`
- `prompt-design.md`
- `accuracy-safeguards.md`

## Open Questions
- When should consolidated content migrate into the five Session 2 files?
- How will the risk-scoring rubric be calibrated and versioned?
- Which evaluation dataset will track hallucination rate over time?
