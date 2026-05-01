---
title: Risks Docs
description: Index of canonical risk register for ClauseGuard — legal, technical, market, product, and operational risks.
category: risks
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [risks, register, legal, technical, index]
source_sessions: [1, 2]
---

# Risks Docs

## Summary

This folder holds ClauseGuard's canonical risk register. Session 1 enumerated risks across legal, technical, market, product, and operational categories with likelihood, impact, and mitigation for each. Session 2 proposed consolidating these into `risk-register.md`. Three risks are flagged as *existential* — to be watched daily.

## Details

### Top existential risks (Session 1 — watch daily)
1. **Legal liability** — one lawsuit ends the company. Disclaimers are not optional.
2. **AI accuracy** — one viral "ClauseGuard missed this" tweet permanently damages trust.
3. **Trust / data breach** — contracts are highly sensitive; one breach ends the company.

### Risk register (Session 1)
| Category | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| Legal | Accused of practicing law | Medium | Critical | Bulletproof disclaimers, lawyer-reviewed ToS, "insights not advice" framing |
| Legal | User sues over bad advice | Low | Critical | Liability cap, insurance, confidence scores, clear limits |
| Legal | GDPR / privacy violation | Medium | High | Privacy-by-design, DPO, DPAs |
| Technical | AI hallucinations | High | High | Quoted evidence, confidence scores, flag low-confidence |
| Technical | OCR failure on photos | High | Medium | Multiple OCR providers, quality check + retry |
| Technical | LLM cost overrun | Medium | High | Caching, tiered models, rate limits, quotas |
| Technical | Data breach | Low | Critical | Encryption, pen testing, bug bounty, SOC 2 |
| Market | Freelancers won't pay | Medium | High | Validate pre-build; freemium funnel |
| Market | Incumbent competitor | Medium | Medium | Move fast, own the freelancer niche |
| Market | Low willingness-to-pay | Medium | High | Interview-driven pricing, annual plans |
| Product | Users don't trust AI | High | High | Transparency, evidence quotes, confidence UI |
| Product | Scope creep | High | High | Lock MVP spec, feature freeze |
| Operational | Solo founder burnout | High | High | Realistic phasing, contractor help |

### Planned file structure (Session 2)
- `risk-register.md` — single canonical document.

## Open Questions
- How frequently should the register be reviewed and re-scored?
- Which risks should trigger explicit ADRs when mitigations are chosen?
