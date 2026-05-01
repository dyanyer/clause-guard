---
title: AI Prompt System
description: Prompt-design rules, principles, and structured-output requirements for ClauseGuard AI.
category: ai
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [ai, prompts, structured-output, safeguards]
source_sessions: [1, 2]
---

# AI Prompt System

## Summary

ClauseGuard's prompts are the primary lever for accuracy, explainability, and legal safety. Session 1 establishes strict prompt-design rules: prompts must reference exact clause text, demand evidence, require structured JSON output, include confidence scores, and avoid speculation. The goal is consistent AI output with minimal hallucination and fully explainable results.

## Details

### Prompt-design rules (from CLAUDE.md + Session 1)
1. **Always reference the exact clause text** — prompts must force the model to quote verbatim from the document.
2. **Require evidence from the document** — no insight is valid without a quoted source.
3. **Avoid speculation** — if the document does not support a conclusion, the model must say so.
4. **Require structured output** — JSON schema enforced for every analysis stage.
5. **Include confidence scores** — every output field must carry a calibrated confidence.

### AI design principles
1. The AI must only analyze text that exists in the contract.
2. The AI must quote the clause being analyzed.
3. The AI must avoid speculation.
4. The AI must explain reasoning in plain language.
5. The AI must include confidence scores.
6. The AI must never give legal advice.

### Prompt stages (mirrors the 9-stage pipeline)
- **Clause segmentation prompt** — rule-based first, LLM fallback with strict boundaries.
- **Clause classification prompt** — outputs one of the 12 canonical clause types with JSON schema.
- **Risk-scoring prompt** — few-shot examples + rubric, outputs 0–100 score with risk factors.
- **Explanation prompt** — plain English, ≤3 sentences, must quote the clause, no advice.
- **Summarization prompt** — 3–5 bullet TL;DR of the whole contract.

### Structured output requirements
Each clause output must contain at minimum:
- `clause_type`
- `clause_text` (verbatim quote)
- `risk_score` (0–100)
- `risk_band` (`low` | `medium` | `high`)
- `explanation` (plain English, ≤3 sentences)
- `confidence` (0–1)
- `low_confidence_flag` (bool)

### Accuracy safeguards reinforced in prompts
- Prompts must instruct the model to flag uncertainty rather than guess.
- High-risk outputs must include "consult a lawyer" phrasing.
- The legal disclaimer must be appended to every analysis response.
- Hallucination target: **<2%** of insights not grounded in quoted text.

### Model routing
- Haiku 4.5 — cheap, fast path for simple classification.
- Sonnet 4.6 — higher-stakes reasoning (risk scoring, explanation) where quality matters.
- Route by complexity rather than defaulting to the largest model — cost control strategy from Session 1.

### Related reusable prompt library
Session 2 proposes a `prompts/` directory with reusable prompt files under stage-specific subfolders (`analysis/`, `classification/`, `risk/`, `summary/`). Each should follow the `prompts/_template.md` frontmatter convention.

## Open Questions
- What few-shot examples best calibrate the risk-scoring rubric without biasing toward a specific industry?
- How should prompts handle contracts in languages other than English in MVP (reject vs. best-effort)?
- Can a single structured-output schema span all stages, or should each stage define its own?
