---
title: Roadmap Docs
description: Index of canonical roadmap documentation — phases, milestones, and KPIs.
category: roadmap
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [roadmap, phases, milestones, kpis, index]
source_sessions: [1, 2]
---

# Roadmap Docs

## Summary

This folder holds the canonical roadmap knowledge. Session 1 defined a 6-phase plan (Phase 0 Validation → Phase 6 Growth) with explicit exit gates for each phase. Session 2 proposed splitting roadmap content into `phases.md`, `milestones.md`, and `kpis.md`. The full phased plan currently lives in `docs/roadmap.md`.

## Details

### Phase summary
| Phase | Focus | Exit criterion |
|---|---|---|
| 0 — Validation | Prove demand | 200 waitlist or 20 pre-orders |
| 1 — MVP Planning | Lock scope | Signed-off spec + prototype |
| 2 — Pre-Dev | Infra & team | Stack chosen, team in place |
| 3 — Development | Build MVP | Internal dogfood passes |
| 4 — Closed Beta | Validate quality | 80% "would pay" |
| 5 — Public Launch | First revenue | 500 paying users |
| 6 — Growth | Scale | Sustainable CAC:LTV |

### 30 / 60 / 90 day plan (Session 1)
- **Days 1–30:** interviews, landing page, wizard-of-oz analyses, competitor study, lawyer for disclaimers.
- **Days 31–60:** lock scope, wireframes, prompt experiments, cost modeling, stack + AI provider, legal drafts, pricing validation.
- **Days 61–90:** infra setup, schema + API spec, hire dev/designer, AI processing prototype, beta list, go/no-go criteria.

### KPI targets (Session 1)
- MVP: 1,000+ signups, 5–10% paid conversion, 5,000+ contracts analyzed, NPS ≥ 40, week-4 retention ≥ 25%, TTI < 60s.
- AI quality: classification accuracy ≥ 90%, "helpful" ≥ 80%, hallucination < 2%.
- Business (Month 6): MRR $5k–$10k, CAC < $30, LTV > $120, churn < 6%, gross margin ≥ 75%.

### Planned file structure (Session 2)
- `phases.md`
- `milestones.md`
- `kpis.md`

## Open Questions
- How strictly should each phase gate be enforced if partial signals arrive?
- Should KPIs be moved to `docs/kpis/` or kept inside the roadmap folder?
