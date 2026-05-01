---
title: API Design
description: Draft REST API surface for ClauseGuard's backend.
category: architecture
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [api, rest, backend]
source_sessions: [1, 2]
---

# API Design

## Summary

Session 1 specifies that the backend must expose a clean REST API, with AI processing triggered asynchronously through a job queue. Session 1 also flags "data schema + API spec" as a Phase 2 (pre-development) deliverable to be finalized *before* writing production code. This document captures the initial draft API surface aligned with the MVP flow: upload → analyze → view → archive.

## Details

### Design principles (from Session 1 + CLAUDE.md)
- Clean REST — no RPC-style endpoints.
- Authenticated for every contract-related route.
- Contract text must never appear in log output, including request/response logs.
- AI processing is asynchronous: analyze endpoints enqueue jobs, clients poll or subscribe for results.
- Design the API before implementing features.

### Draft endpoints

#### `POST /contracts/upload`
Upload a contract file (PDF, DOCX, image, or plain text).
- **Auth:** required.
- **Body:** multipart file or text payload + metadata.
- **Response:** contract ID, storage reference, validation status.
- Backend stores the file in encrypted object storage before returning.

#### `POST /contracts/analyze`
Trigger AI analysis on a previously uploaded contract.
- **Auth:** required.
- **Body:** `{ contractId }`
- **Behavior:** enqueues a job on the AI processing queue; returns a job/analysis ID immediately.
- **Response:** analysis ID and initial status (`queued`).

#### `GET /contracts/{id}`
Returns the contract and its analysis (if available).
- **Auth:** required; enforces per-user isolation.
- **Response:** contract metadata, analysis status, clauses (type, quoted text, risk score, explanation, confidence), and executive summary.

#### `GET /contracts`
Returns the authenticated user's uploaded contracts (archive).
- **Auth:** required.
- **Response:** paginated list with summary fields (title, upload date, overall risk, status).

### Additional endpoints implied by Session 1 (to be specified in Phase 2)
- **Delete contract** — user-controlled deletion is a required privacy feature.
- **Billing / subscription** — Stripe integration for Solo / Pro / Team tiers.
- **Auth** — signup, login, session management (email + Google OAuth per Session 1 UX flow).
- **Export** — annotated PDF export is a Phase 2 feature.

### Response conventions
- Every analysis response must include the legal disclaimer string (see `docs/legal.md`).
- Every clause object must include a confidence score.
- Low-confidence results must be explicitly flagged in the response payload so the client can render them differently.

## Open Questions
- Should results be delivered via polling, Server-Sent Events, or WebSockets to support "insights start streaming in 10 seconds"?
- Is analysis a child resource of a contract (`POST /contracts/{id}/analyses`) or a sibling resource?
- How are free-tier quotas and rate limits enforced at the API layer?
