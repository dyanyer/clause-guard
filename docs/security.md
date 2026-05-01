---
title: Security & Privacy
description: Security, privacy, and data-handling requirements for ClauseGuard.
category: security
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [security, privacy, gdpr, encryption]
source_sessions: [1]
---

# Security & Privacy

## Summary

Contracts are among the most sensitive documents users will ever upload. Session 1 treats trust as a core product feature: a single breach would end the company. The security model is privacy-by-design, with encryption in transit and at rest, strict per-user isolation, zero-retention LLM usage, user-controlled deletion, and a hard rule that contract text must never appear in logs.

## Details

### Data handling requirements (Session 1)
| Concern | Approach |
|---|---|
| In-transit | TLS 1.3 everywhere |
| At-rest | AES-256 encryption; per-user keys where feasible |
| Logs | Never log contract text — hash IDs only |
| LLM provider | Use no-training / zero-retention API tiers |
| Retention | User-controlled; default 90-day auto-delete option |
| Access control | Strict per-user isolation; audit trail |
| PII | Optional redaction pass before LLM call |
| Compliance | GDPR + CCPA ready from day one |

### Security requirements (CLAUDE.md + Session 1)
- Encrypted file storage.
- Secure upload endpoints.
- Strict access control and authenticated API requests.
- Optional contract deletion surfaced prominently in the UI.
- Pen testing and bug bounty as the product scales.
- SOC 2 readiness as a growth-stage target.

### Privacy rules
- Encrypted storage.
- Private user document access — contracts never shared across users.
- Minimal data retention.
- User-controlled deletion.
- Contracts must never be repurposed for model training.

### UX implications
- Prominent "Delete" button — privacy is a feature, not a footnote.
- Upload flow must *feel* secure (one of the "moments of truth" in Session 1).
- Clear, non-intrusive disclaimers that reinforce trust rather than protect legal cover.

### Top existential security risks (from Session 1 risk register)
1. **Data breach** — low likelihood, critical impact. Mitigation: encryption, pen testing, bug bounty, SOC 2 path.
2. **GDPR / privacy violation** — medium likelihood, high impact. Mitigation: privacy-by-design, DPO, DPAs.

## Open Questions
- Will per-user encryption keys be feasible in MVP, or should it wait until Phase 4?
- Which LLM providers offer contractual zero-retention guarantees acceptable to enterprise buyers?
- What is the right default retention window (30, 60, 90 days) given the contract re-review use case?
