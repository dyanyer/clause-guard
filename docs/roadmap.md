---
title: Development Roadmap
description: Phased plan from market validation through growth for ClauseGuard.
category: roadmap
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [roadmap, phases, milestones]
source_sessions: [1]
---

# Development Roadmap

## Summary

Session 1 laid out a 6-phase plan (Phase 0 through Phase 6) that moves from market validation, through MVP planning, pre-development, build, closed beta, public launch, and finally growth. Timelines are deliberately framed as *relative phases*, not calendar promises — each phase has explicit exit criteria to prevent premature progression.

## Details

### Phase 0 — Market Validation
**Goal:** Prove the pain is real and people will pay.
- 30+ user interviews with freelancers & founders.
- Landing page with waitlist (measure conversion).
- Competitive analysis (LawGeex, Spellbook, Ironclad, Harvey, Robin AI).
- Manually analyze 10 real contracts for waitlist users (wizard-of-oz).
- **Exit gate:** 200+ waitlist signups OR 20 paying pre-orders.

### Phase 1 — MVP Planning & Design
**Goal:** Lock scope, design UX, validate AI feasibility.
- Finalize MVP feature list (resist scope creep).
- Wireframes + clickable Figma prototype.
- AI prompt experiments with 20 sample contracts.
- Cost-per-analysis modeling.
- Legal review of disclaimers + ToS.
- **Exit gate:** Signed-off spec + prototype.

### Phase 2 — Pre-Development Prep
**Goal:** Set up rails before writing app code.
- Choose tech stack (recommended: TypeScript/Next.js web first, React Native later).
- Set up infrastructure (cloud, storage, queues).
- AI provider selection + contract negotiation.
- Data schema + API spec.
- Hire/contract a full-stack dev and designer if solo.
- **Exit gate:** Stack chosen, team in place.

### Phase 3 — MVP Development
**Goal:** Build the smallest thing that delivers the 60-second promise.
- Web app first (faster than mobile).
- Core upload → analyze → display flow.
- Auth + encrypted storage.
- Billing integration (Stripe).
- Internal dogfooding on 50+ contracts.
- **Exit gate:** Internal dogfood passes.

### Phase 4 — Closed Beta & Testing
**Goal:** Validate accuracy and UX with real users.
- Invite waitlist in cohorts of 50.
- Track accuracy feedback, time-to-insight, NPS.
- Iterate on prompts and risk-scoring rubric.
- Legal team review of outputs.
- **Exit gate:** ≥80% of users say "I'd pay for this."

### Phase 5 — Public Launch
**Goal:** Acquire first 500 paying customers.
- ProductHunt + IndieHackers launch.
- Content marketing (contract breakdowns).
- Partnerships with freelance platforms.
- Small-budget paid acquisition experiments.
- **Exit gate:** 500 paying users.

### Phase 6 — Growth & Expansion
- Mobile app (React Native).
- Benchmark database.
- Team tier rollout.
- API partnerships (Bonsai, HoneyBook, Dubsado).
- **Exit gate:** Sustainable CAC:LTV.

### 30 / 60 / 90 day priorities (Session 1)
- **Days 1–30 — Validate:** interviews, landing page, wizard-of-oz, competitor study, lawyer for disclaimers.
- **Days 31–60 — Design & De-risk:** lock MVP scope, wireframes, prompt experiments, cost modeling, stack + AI provider, draft ToS/privacy/disclaimer, pricing validation.
- **Days 61–90 — Prepare to Build:** infra setup, finalize data schema + API spec, hire dev/designer, AI processing prototype (CLI), assemble 50-person beta list, set go/no-go criteria.

## Open Questions
- How long should Phase 0 run before moving on if validation is ambiguous?
- Is a web-first launch compatible with the "mobile-native" differentiator from Session 1, or does that risk diluting positioning?
- Which beta cohort size balances feedback volume and founder bandwidth?
