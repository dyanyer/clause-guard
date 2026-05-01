---
title: ClauseGuard Planning Blueprint
description: End-to-end pre-development blueprint synthesizing product, users, features, AI, business, risks, and next steps.
category: product
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [blueprint, planning, strategy, mvp]
source_sessions: [1]
---

# ClauseGuard Planning Blueprint

## Summary

This blueprint consolidates the Session 1 pre-development plan into a single reference. It covers product vision, users, MVP scope, user flow, AI architecture, monetization, roadmap, risks, KPIs, and the 30/60/90-day action plan. It is intended as a high-signal summary — deeper topic-specific detail lives in the sibling docs (`product.md`, `ai-system.md`, `roadmap.md`, etc.).

## Details

### 1. Product vision & value proposition
- **Mission:** "Help non-lawyers understand what they're signing — in 60 seconds, for the price of a coffee."
- **UVP:** Plain-English contract insights in under a minute.
- **Differentiators:** speed + clarity, freelancer-first UX, industry benchmarks, traffic-light severity scoring, mobile-native.
- **Not:** legal advice, contract drafter, negotiation bot, lawyer marketplace.

### 2. Target users
- Freelance Maya (core ICP) — $10–$20/mo tolerance.
- Startup Sam — $30–$99/mo.
- Agency Owner Alex — $100–$300/mo.
- Secondary (Phase 2+): small law firms, SMB procurement, startup HR.

### 3. MVP feature matrix (must-have)
1. Upload PDF/DOCX/image/text.
2. OCR for scanned contracts.
3. Clause segmentation.
4. Clause classification (top 12 types).
5. Risk scoring (Low / Med / High).
6. Plain-English explanations.
7. Executive summary (3–5 bullets).
8. Contract history / archive.
9. User auth + encrypted storage.
10. Persistent legal disclaimer.

**Rule:** If it doesn't help a user understand risks in 60 seconds, cut it.

### 4. Features explicitly out of MVP
Contract drafting, real-time collaboration, blockchain, custom model training, jurisdiction-specific legal engines, "talk to your contract" chatbot.

### 5. User flow
Landing → "Analyze a contract free" (no signup wall) → Upload → Progress screen (15–30s) → Results dashboard (risk summary, TL;DR, clause breakdown) → Signup to save → Archive.

Seven key screens: Landing, Upload, Processing, Results, Clause Detail, Archive, Settings.

"Moments of truth": upload (feel secure), first result (feel useful), clause explanation (feel human), disclaimer (feel honest).

### 6. AI & technical considerations
- Pragmatic LLM-first architecture with rule-based pre-processing.
- Foundation models: Claude Sonnet 4.6 for quality, Haiku 4.5 for cheap classification.
- Structured JSON output, quoted evidence, confidence scores.
- Per-analysis cost target: **$0.05–$0.15**.
- See `docs/ai-system.md` and `docs/architecture.md`.

### 7. Monetization
| Tier | Price | Target |
|---|---|---|
| Free | $0 | Trial — 2 contracts/month |
| Solo | $12/mo | Freelancers — 15/mo |
| Pro | $29/mo | Founders — 50/mo + benchmarks |
| Team | $79/mo | Agencies — 5 seats, 200/mo |
| Enterprise | Custom | Law firms, procurement |

Unit economics targets: ≥75% gross margin on Solo; AI cost ≤$0.15/contract; CAC payback ≤4 months; LTV:CAC ≥3:1.

### 8. Roadmap
Phases 0–6: Validation → MVP Planning → Pre-Dev → Development → Closed Beta → Public Launch → Growth. See `docs/roadmap.md` for exit gates.

### 9. Risk matrix (top risks)
- **Legal liability** — disclaimers are not optional.
- **AI hallucination** — require quoted evidence and confidence scores.
- **Trust / data breach** — encryption, zero-retention LLMs, SOC 2 path.
- **Willingness to pay** — validate with pre-orders.
- **Scope creep** — feature freeze on MVP.

### 10. KPIs (first 90 days post-launch)
- 1,000+ signups.
- 5–10% paying conversion.
- 5,000+ contracts analyzed.
- Time-to-first-insight < 60s.
- NPS ≥ 40.
- Week-4 retention ≥ 25%.

AI quality: classification accuracy ≥ 90%, "helpful" rating ≥ 80%, hallucination rate < 2%.

### 11. Strategic principles (Session 1 "pin to the wall")
1. 60 seconds or nothing.
2. Insights, not advice.
3. Quote the clause — no evidence, no insight.
4. Freelancer-first.
5. Trust is the product.
6. Cut before you build.
7. Validate with money, not opinions.

### 12. Honest challenges (Session 1 pushback)
- Willingness-to-pay is unproven — validate with pre-orders.
- Legal liability is real; "insights" is a fig leaf without lawyer review.
- "60 seconds" is a hard promise; streaming insights may be the pragmatic framing.
- Competitors (Spellbook, Harvey, Robin AI) are well-funded — own the freelancer niche.
- Benchmarks require a corpus — plan its sourcing.
- Mobile OCR on photos is harder than it looks.
- Solo founders underestimate the legal/compliance workload.

## Open Questions
- Web-first vs. mobile-first for MVP — which wins given the "mobile-native" differentiator?
- How to source the benchmarks corpus ethically and sustainably?
- Which partnerships (Bonsai, HoneyBook, Dubsado) are most strategic to pursue first?
