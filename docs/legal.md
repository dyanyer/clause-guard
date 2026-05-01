---
title: Legal Safeguards & Disclaimers
description: Legal positioning, required disclaimer language, and liability mitigation rules for ClauseGuard.
category: risks
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [legal, disclaimer, liability, compliance]
source_sessions: [1]
---

# Legal Safeguards & Disclaimers

## Summary

Session 1 identifies legal liability as one of the top three *existential* risks for ClauseGuard: a single lawsuit could end the company. The product must therefore never present itself as legal advice. Every surface — marketing, in-app copy, AI output — must carry the "insights, not advice" framing, and all high-risk clauses must recommend professional legal review.

## Details

### Non-negotiable positioning
ClauseGuard describes itself exclusively as: **"AI-generated contract insights for educational purposes only."**

The product must never:
- Recommend specific legal actions.
- Give legal conclusions.
- Claim legal accuracy or correctness.
- Position itself as a replacement for a lawyer.

### Required disclaimer wording
"This tool provides AI-generated contract insights for educational purposes only and does not constitute legal advice."

Placement rules (from Session 1 UX principles):
- Clear but non-intrusive.
- Always visible in results screens.
- Must not be gated behind a paywall.

### Risk notices for high-risk clauses
When any clause scores in the **71–100** (High Risk) band, the output must advise the user to consult a qualified attorney before acting.

### Liability mitigation strategy
- Provide explanations rather than recommendations.
- Show confidence scores with every insight.
- Flag low-confidence results explicitly.
- Encourage professional review for important or high-risk contracts.
- Cap liability in Terms of Service (lawyer-reviewed).
- Carry appropriate insurance before public launch.
- Obtain lawyer sign-off on disclaimer wording *before* writing production code (Session 1 "critical decision").

### Top legal risks (from Session 1 risk register)
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Accused of practicing law | Medium | Critical | Bulletproof disclaimers, lawyer-reviewed ToS, "insights not advice" framing everywhere |
| User sues over bad advice | Low | Critical | Liability cap in ToS, insurance, confidence scores, clear limits |
| GDPR / privacy violation | Medium | High | Privacy-by-design, DPO, DPAs |

### Compliance surface
- GDPR + CCPA ready from day one.
- Legal entity and jurisdiction decision listed in Session 1 as a "critical decision to make BEFORE writing production code."

## Open Questions
- Which jurisdiction(s) should the legal entity be registered in to minimize liability exposure?
- What liability cap is defensible in ToS while remaining enforceable in target markets?
- Should the product gate the first analysis behind an explicit disclaimer acknowledgement?
