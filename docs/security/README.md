---
title: Security Docs
description: Index of canonical security, privacy, and legal-disclaimer documentation for ClauseGuard.
category: security
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [security, privacy, legal, index]
source_sessions: [1, 2]
---

# Security Docs

## Summary

This folder holds canonical security and privacy documentation. Session 1 treats trust as the product's most load-bearing feature: encryption in transit and at rest, zero-retention LLM usage, strict per-user isolation, user-controlled deletion, and a hard rule that contract text must never appear in logs. Session 2 proposed splitting this content into `security.md`, `privacy.md`, and `legal-disclaimer.md`. Consolidated content currently lives in `docs/security.md` and `docs/legal.md`.

## Details

### Security requirements (Session 1)
- TLS 1.3 in transit; AES-256 at rest.
- Per-user isolation with audit trail.
- No contract text in logs — hash IDs only.
- Zero-retention / no-training LLM tiers.
- Default 90-day auto-delete option, user-controlled.
- GDPR + CCPA ready from day one.
- Pen testing, bug bounty, SOC 2 path as the product scales.

### Privacy rules
- Encrypted storage.
- Private per-user access — contracts never shared.
- Minimal retention; prominent delete button.
- Contracts never repurposed for training.

### Legal disclaimer (mandatory wording)
"This tool provides AI-generated contract insights for educational purposes only and does not constitute legal advice."

- Must appear on every analysis surface.
- Must never be gated behind a paywall.
- High-risk clauses must additionally recommend consulting a qualified attorney.

### Top existential risks
1. Legal liability — one lawsuit can end the company.
2. AI accuracy — one viral "ClauseGuard missed this" tweet damages trust permanently.
3. Data breach — contracts are highly sensitive.

### Planned file structure (Session 2)
- `security.md`
- `privacy.md`
- `legal-disclaimer.md`

## Open Questions
- What is the right default retention window for MVP?
- Which LLM providers offer contractual zero-retention guarantees suitable for enterprise buyers?
- When should SOC 2 work begin relative to the launch phases?
