---
title: Architecture Docs
description: Index of canonical architecture documentation — system overview, backend, mobile, and data models.
category: architecture
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [architecture, index, backend, mobile]
source_sessions: [1, 2]
---

# Architecture Docs

## Summary

This folder holds canonical architecture documentation. Session 1 established the three-component architecture (mobile client, backend REST API, async AI processing service) and Session 2 proposed splitting the architecture docs into `system-overview.md`, `backend.md`, `mobile.md`, and `data-models.md`. The current consolidated content lives in `docs/architecture.md` and `docs/api-design.md`.

## Details

### Component summary (Session 1)
- **Mobile / web client** — lightweight, handles auth, upload, display, and history.
- **Backend REST API** — accounts, contract storage, job orchestration, billing, retrieval.
- **AI processing service** — async pipeline for text extraction, segmentation, classification, risk scoring, explanation, summarization.

All AI work runs as background jobs via a job queue. Contracts are stored in encrypted object storage.

### Architectural principles
- Simple architecture for MVP; avoid unnecessary microservices.
- Small, modular units.
- AI logic separated from business logic.
- APIs designed before features are implemented.
- Web-first (Next.js / TypeScript) for MVP speed; React Native mobile in Phase 6.

### Planned file structure (Session 2)
- `system-overview.md` — the three-component diagram and flow.
- `backend.md` — API responsibilities, endpoints, job queue.
- `mobile.md` — screens, responsibilities, state management.
- `data-models.md` — User, Contract, Clause, Analysis, Subscription schemas.

### Cross-references
- API surface: `docs/api-design.md`
- Pipeline detail: `docs/ai-system.md`
- Security constraints: `docs/security.md`

## Open Questions
- What is the target tech stack for MVP beyond Next.js (database, queue, storage)?
- Where should the data model schemas live — here or colocated with the backend scaffold?
- Should mobile app development begin in parallel with the web MVP or strictly after?
