---
title: System Architecture
description: High-level architecture for ClauseGuard's mobile, backend, and AI processing components.
category: architecture
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08
tags: [architecture, backend, mobile, ai-pipeline]
source_sessions: [1, 2]
---

# System Architecture

## Summary

ClauseGuard is composed of three major components: a lightweight mobile/web client, a backend REST API, and an asynchronous AI processing service. Session 1 defined a pragmatic cloud architecture that emphasizes security, asynchronous processing for large files, and clean separation between AI logic and business logic.

## Details

### High-level component diagram (Session 1)

```
[Mobile/Web Client]
      ↓ HTTPS
[API Gateway + Auth]
      ↓
[Backend API (REST)]  ←→  [Encrypted Object Storage]
      ↓ (async job)
[Job Queue]
      ↓
[AI Processing Service]
  ├── Text Extraction (PDF/DOCX/OCR)
  ├── Clause Segmentation
  ├── Classification + Risk Scoring (LLM)
  └── Explanation Generation (LLM)
      ↓
[Results DB] → Client
```

### Mobile app responsibilities
- User authentication and account management
- Contract upload (file, photo, paste)
- Displaying analysis results and traffic-light risk summary
- Contract history / archive
- Remains lightweight; delegates work to backend services

### Backend API responsibilities
- User accounts, authentication, and authorization
- Contract storage (encrypted)
- Creating and orchestrating AI processing jobs
- Retrieval of contracts and analyses
- Billing and subscription management (Stripe)
- Expose a clean REST API

### AI processing service responsibilities
- Document text extraction (PDF, DOCX, OCR for images)
- Text cleaning
- Clause segmentation
- Clause classification
- Risk scoring
- Explanation generation
- Contract summarization

All AI processing is **asynchronous**. Large files are processed as background jobs to keep the client responsive and support the "insights start streaming in 10 seconds" UX commitment noted in Session 1.

### Processing flow
1. User uploads contract via client.
2. Backend validates file and stores it in encrypted object storage.
3. Backend enqueues a job on the job queue.
4. AI service dequeues, runs the 9-stage pipeline (see `docs/ai-system.md`).
5. Results are persisted to the results DB.
6. Client polls or subscribes for results and renders the dashboard.

### Architectural principles (from Session 1 + CLAUDE.md)
- Prefer simple architecture for MVP; avoid unnecessary microservices.
- Keep modules small and modular.
- Separate AI logic from business logic.
- Design APIs before implementing features.
- Web-first (Next.js / TypeScript recommended) for faster time-to-market; React Native mobile app in Phase 6.

## Open Questions
- Which cloud provider and region will satisfy GDPR data-residency requirements?
- Should OCR run inside the AI service or as a separate microservice (Textract vs. self-hosted Tesseract)?
- What job-queue technology balances simplicity and durability for MVP (e.g., managed SQS, Postgres-backed queue)?
