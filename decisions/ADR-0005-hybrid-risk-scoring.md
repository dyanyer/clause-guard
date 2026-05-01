---
id: ADR-0005
title: Hybrid Risk Scoring Architecture
status: accepted
date: 2026-04-08
deciders: [founder]
tags: [ai, scoring, architecture]
---

# ADR-0005: Hybrid Risk Scoring Architecture

## Context

ClauseGuard analyzes contracts and produces risk insights for freelancers and small businesses.
A key capability of the system is evaluating individual contract clauses and assigning a **risk score**.

The scoring system must be:

- consistent
- explainable
- resistant to hallucination
- auditable
- reproducible

Two primary approaches were considered.

**Pure LLM-based scoring**

Advantages:

- understands complex legal language
- adaptable to different clause wording

Disadvantages:

- non-deterministic outputs
- hallucinated reasoning
- inconsistent scoring
- limited auditability

**Pure rule-based scoring**

Advantages:

- deterministic
- transparent
- cheap to run
- easy to audit

Disadvantages:

- struggles with nuanced legal phrasing
- brittle across different contract styles
- difficult to generalize across industries

Because neither approach alone satisfies all requirements, a hybrid model is necessary.

---

## Decision

ClauseGuard will implement a **Hybrid Risk Scoring Architecture** combining:

1. **Rule-Based Scoring**
2. **LLM Semantic Evaluation**
3. **Evidence Verification**
4. **Confidence Scoring**

The scoring pipeline will operate as follows:

1. Clause text is analyzed using rule-based detectors to identify measurable signals.
2. The clause is evaluated by an LLM to capture semantic risks not covered by deterministic rules.
3. The LLM must return **verbatim evidence quotes** supporting each detected signal.
4. An evidence verification layer validates the quotes against the original contract text.
5. A hybrid combiner calculates the final risk score.

Final score formula:

```
final_score =
  (0.45 * rule_score) +
  (0.55 * llm_score * evidence_validity)
```

Where:

- `rule_score` = deterministic rule evaluation
- `llm_score` = semantic LLM evaluation
- `evidence_validity` = percentage of verified evidence quotes

If evidence validation fails or the validity score falls below 0.5, the system will fall back to rule-based scoring only.

Risk scores will be grouped into bands:

| Band   | Score Range | Meaning                                               |
| ------ | ----------- | ----------------------------------------------------- |
| Low    | 0–30        | Informational                                         |
| Medium | 31–70       | Review recommended                                    |
| High   | 71–100      | Strong recommendation to consult a legal professional |

Each clause result will also include a **confidence score** derived from evidence quality, signal coverage, and agreement between rule and LLM scoring.

All scoring outputs will be stored as immutable records for reproducibility and auditing.

---

## Consequences

Positive:

- combines deterministic and semantic analysis
- reduces hallucination risk through evidence verification
- improves explainability through explicit signals and quotes
- supports auditing and reproducibility
- allows scoring weights to be tuned over time

Negative:

- more complex system architecture
- additional processing stages
- requires maintenance of rule definitions and scoring weights

---

## Alternatives Considered

### Pure LLM Scoring

Rejected because results may be inconsistent and difficult to audit.
LLMs may hallucinate reasoning or fabricate evidence without verification.

### Pure Rule-Based Scoring

Rejected because deterministic rules alone cannot capture complex legal semantics and nuanced clause structures.
