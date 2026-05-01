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

You are ClauseGuard’s AI risk modeling architect.

Using the clause taxonomy we defined, design the risk scoring system.

For each clause category define:

1. Risk signals
2. Risk weights
3. Scoring rules
4. Risk band thresholds
5. Example scoring scenarios

Also define:

- how rule-based scoring and LLM scoring combine
- how evidence must be extracted
- how hallucinated evidence is prevented
- how risk confidence is calculated

Output a structured specification suitable for implementation.

## Response

ClauseGuard Risk Scoring System Specification
AI-generated contract insights for educational purposes only. Not legal advice.

1. Scoring Architecture Overview

Clause Text
│
├──► Rule-Based Scorer ──► rule_score (0–100), rule_signals[]
│
└──► LLM Scorer ──► llm_score (0–100), llm_signals[], evidence[]
│
▼
Evidence Verifier (substring match)
│
▼
Hybrid Combiner ──► final_score, confidence, band
Final score formula:

final*score = (w_rule * rule*score) + (w_llm * llm_score \* evidence_validity)
where w_rule = 0.45, w_llm = 0.55 (tunable per clause type)
Risk bands (global):

Band Range Action
Low 0–30 Informational
Medium 31–70 Review recommended
High 71–100 Strong recommendation: consult a legal professional 2. Per-Category Specification
2.1 Non-Compete
Risk signals

Signal Type Detection
duration_months numeric regex `(\d+)\s\*(months?
geographic_scope enum {none, city, state, country, worldwide}
industry_breadth enum {narrow, related, any}
compensation_during bool "garden leave", "paid"
penalty_clause bool liquidated damages present
Weights

Signal Weight
duration 30
geo_scope 25
industry_breadth 20
no_compensation 15
penalty 10
Scoring rules

duration: ≤6mo→5, 7–12→15, 13–24→25, >24→30
geo: none→0, city→5, state→12, country→20, worldwide→25
industry: narrow→5, related→12, any→20
no_compensation→15; penalty→10
Example scenarios

Scenario Score Band
6mo, city, narrow, paid, no penalty 15 Low
18mo, country, related, unpaid 67 Medium
36mo, worldwide, any industry, unpaid, penalty 100 High
2.2 Non-Solicitation
Signals: duration, target_scope (employees/clients/both), reach (current/former/prospects)
Weights: duration 35, target_scope 35, reach 30
Rules: duration ≤12mo→10, 13–24→25, >24→35; both targets→35; includes prospects→30

2.3 IP Assignment
Signals: scope (work-product / all-inventions / pre-existing), moral_rights_waiver, post-termination_assignment, background_IP_carveout
Weights: scope 40, moral_rights 20, post-termination 25, no_carveout 15
Rules: all-inventions incl. pre-existing→40; explicit moral rights waiver→20; assignment after termination→25; no background IP exclusion→15

2.4 Liability Limitation
Signals: cap_amount (vs contract value), mutual_vs_unilateral, carveouts (gross negligence, IP, confidentiality), exclusion_of_consequential
Weights: cap 35, unilateral 25, missing_carveouts 25, broad_exclusion 15
Rules: cap < 1× fees→35; unilateral (only vendor protected)→25; no carveouts for willful misconduct→25

2.5 Indemnification
Signals: scope (mutual/one-sided), triggers (negligence/any claim), defense_control, cap_present
Weights: one-sided 35, broad_triggers 30, no_cap 20, no_defense_rights 15

2.6 Termination Rights
Signals: mutual_termination, notice_period_days, termination_for_convenience, cure_period, survival_clauses
Weights: asymmetry 35, short_notice 25, no_cure 25, broad_survival 15
Rules: only one party can terminate→35; notice <14d→25; no cure period→25

2.7 Auto-Renewal
Signals: renewal_term_length, opt_out_window_days, price_escalation, notice_method
Weights: opt_out_window 35, term_length 25, escalation 25, restrictive_notice 15
Rules: opt-out <30d→35; renewal >12mo→25; auto price increase→25

2.8 Confidentiality
Signals: duration, definition_breadth, residual_clause, return/destruction, mutual
Weights: duration 25, breadth 30, no_residual_protection 20, no_return 15, unilateral 10
Rules: perpetual→25; "any information"→30

2.9 Payment Terms
Signals: net_days, late_fee_pct, dispute_window, advance_payment, currency_risk
Weights: net_days 30, late_fee 20, dispute_window 25, no_milestones 15, fx 10
Rules: net>60→30; dispute window <7d→25

2.10 Arbitration
Signals: mandatory, venue, class_action_waiver, cost_allocation, arbitrator_selection
Weights: class_waiver 30, unfair_venue 25, cost_to_user 25, biased_selection 20

2.11 Governing Law
Signals: jurisdiction_distance, exclusive_forum, hostile_jurisdiction
Weights: distance 35, exclusivity 35, hostile 30

2.12 Exclusivity
Signals: scope (product/market/customer), duration, minimum_commitments, termination_ease
Weights: scope 35, duration 25, minimums 25, lock-in 15

3. Rule-Based + LLM Combination

def combine(rule*score, llm_score, evidence_validity, signal_agreement):
base = 0.45 * rule*score + 0.55 * llm*score * evidence*validity # Penalize disagreement
if abs(rule_score - llm_score) > 30:
base *= 0.9
confidence_penalty = 0.2
else:
confidence_penalty = 0.0
return clamp(base, 0, 100), confidence_penalty
Rule-based runs first; deterministic, cheap, auditable.
LLM runs second with rule output as context (not as answer) to detect nuance.
If LLM and rules disagree by >30 points, the clause is flagged requires_review=true. 4. Evidence Extraction Requirements
LLM must return JSON:

{
"clause_type": "non_compete",
"score": 67,
"signals": [
{
"name": "duration_months",
"value": 18,
"evidence_quote": "for a period of eighteen (18) months following termination",
"char_offset": 1423
}
],
"explanation": "..."
}
Mandatory rules:

Every signal MUST cite a verbatim quote.
Every quote MUST include character offset.
No score may be assigned without ≥1 evidence quote. 5. Hallucinated Evidence Prevention
Verification pipeline:

Substring check — every evidence_quote must exist verbatim in source text (normalized whitespace).
Offset check — source[offset:offset+len(quote)] == quote.
Coverage check — quoted spans must collectively cover ≥60% of the signals claimed.
Rejection — failed quotes are stripped; their signals are dropped.
evidence_validity = verified_signals / total_signals (0.0–1.0).
If evidence_validity < 0.5, the LLM result is discarded and only rule-based scoring is used; confidence capped at 0.5.
Prompt-level safeguards:

"Quote text exactly as written. Do not paraphrase."
"If you cannot find evidence, return signals: []."
"Do not infer terms that are not stated."
Temperature ≤ 0.2; structured output schema enforced. 6. Risk Confidence Calculation

confidence = base\*confidence

- evidence\*validity
- (1 - signal\*disagreement_penalty)
- model\*self_reported_confidence
- coverage_factor
  Factor Range Source
  base_confidence 0.9 constant prior
  evidence_validity 0–1 § 5
  signal_disagreement_penalty 0–0.3 rule vs LLM divergence
  model_self_reported 0–1 LLM JSON field
  coverage_factor 0–1 % of expected signals detected
  Confidence bands:

Confidence Display
≥0.8 High confidence
0.5–0.79 Moderate — review suggested
<0.5 Low — manual review required
Low-confidence high-risk clauses MUST trigger an explicit "consult a legal professional" notice in the UI.

7. Implementation Notes
   Store per-clause results as immutable records: {clause_id, rule_score, llm_score, final_score, confidence, signals[], evidence[]}.
   All scoring weights live in /ai/config/risk_weights.yaml for tunability without redeploy.
   Rule scorers and LLM scorers are independent modules under /ai/scoring/ to allow A/B evaluation.
   Every scored clause must be reproducible: persist prompt hash, model ID, weight version.

## Key Takeaways

Designed a hybrid risk scoring architecture combining rule-based analysis and LLM evaluation.
Defined global risk bands (Low 0–30, Medium 31–70, High 71–100).
Established weighted scoring per clause category using measurable signals.
Introduced evidence-based scoring where every risk signal must cite a verbatim quote from the clause.
Implemented hallucination safeguards using substring verification and offset validation.
Defined confidence propagation model based on evidence validity, signal coverage, and rule–LLM agreement.
Created penalty mechanisms for large disagreements between deterministic rules and LLM scoring.
Proposed storing risk weights in configurable files (/ai/config/risk_weights.yaml) for tunability.
Introduced immutable scoring records for reproducibility and auditing.

## Follow-ups

Implement the risk scoring configuration file (risk_weights.yaml).
Define the LLM risk evaluation prompt for Stage 6 of the pipeline.
Design the insight generation prompt (Stage 7).
Define the structured schemas for risk signals, evidence, and scores.
Implement the evidence verification module (grounding_check.ts).
Design the risk scoring modules inside /ai/scoring/.
