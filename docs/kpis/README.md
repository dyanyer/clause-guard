---
title: KPIs Docs
description: Index of canonical KPI targets — MVP, AI quality, and business metrics for ClauseGuard.
category: kpis
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [kpis, metrics, index]
source_sessions: [1, 2]
---

# KPIs Docs

## Summary

This folder holds the canonical KPI targets defined in Session 1. KPIs are grouped into three categories: MVP success (first 90 days post-launch), AI quality, and business metrics. Session 2 proposed surfacing KPIs under either `docs/roadmap/kpis.md` or this folder — the canonical content is captured here for now.

## Details

### MVP success (first 90 days post-launch)
| KPI | Target |
|---|---|
| Signups | 1,000+ |
| Paying conversions | 5–10% |
| Contracts analyzed | 5,000+ |
| Time-to-first-insight | < 60 seconds |
| NPS | ≥ 40 |
| Week-4 retention | ≥ 25% |

### AI quality metrics
| Metric | Target |
|---|---|
| Clause classification accuracy | ≥ 90% vs. human review |
| User "helpful" rating per insight | ≥ 80% |
| Low-confidence flag precision | ≥ 70% |
| Hallucination rate (insights not grounded in quoted text) | < 2% |

### Business metrics (Month 6)
| Metric | Target |
|---|---|
| MRR | $5k–$10k |
| CAC | < $30 |
| LTV | > $120 |
| Monthly churn | < 6% |
| Gross margin | ≥ 75% |

### Leading indicators (track weekly)
- Signup → first analysis conversion.
- First analysis → signup conversion (for free-first funnel).
- Analysis → share/export rate.
- Support tickets per 100 analyses (lower = better UX).

### Unit economics targets (Session 1)
- Gross margin per Solo user ≥ 75%.
- AI cost per contract ≤ $0.15.
- CAC payback ≤ 4 months.
- LTV:CAC ≥ 3:1.

## Open Questions
- Which analytics tool will track these KPIs end-to-end from MVP onward?
- What instrumentation is required in the AI service to measure hallucination rate reliably?
- Should KPIs be mirrored inside `docs/roadmap/` per the Session 2 proposal, or kept solely here?
