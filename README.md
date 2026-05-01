---
title: ClauseGuard
description: Implementation-ready MVP skeleton for AI-powered contract insights.
status: mvp-skeleton
owner: founder
last_updated: 2026-05-01
---

# ClauseGuard

ClauseGuard helps freelancers and small businesses upload contracts, identify potentially risky clauses, and read plain-English explanations of what the clauses may mean. It is designed for contract understanding and triage, not legal decision-making.

**Legal disclaimer:** This tool provides AI-generated contract insights for educational purposes only and does not constitute legal advice. Users should consult a qualified attorney before acting on important or high-risk contract terms.

## MVP Stack

- Next.js with TypeScript for the web app and API routes
- PostgreSQL with Prisma for application data
- Auth.js for authentication
- S3-compatible object storage for encrypted contract files
- Redis + BullMQ for background analysis jobs
- OpenAI-compatible LLM client abstraction
- Zod for validation
- Vitest for unit tests

Auth.js is the MVP auth choice because it keeps authentication inside the Next.js app, works cleanly with Prisma/PostgreSQL, and avoids depending on an external SaaS auth vendor before product validation.

## Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

   The sample `CONTRACT_FILE_ENCRYPTION_KEY` is for local development only. Generate a new 32-byte base64 key before deploying anywhere:

   ```bash
   openssl rand -base64 32
   ```

3. Start local infrastructure:

   ```bash
   docker compose up -d
   ```

   This starts PostgreSQL, Redis, MinIO, and a one-shot bucket initializer for `clauseguard-contracts`.

4. Generate Prisma client and sync the local schema:

   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

   Use `npm run prisma:migrate` once the first migration is ready to be committed.

5. Start the web app:

   ```bash
   npm run dev
   ```

6. Start the analysis worker in a second terminal:

   ```bash
   npm run worker
   ```

7. Open the UI:

   ```text
   http://localhost:3000
   ```

8. Run tests:

   ```bash
   npm test
   ```

For local API testing without a real Auth.js provider, keep `ALLOW_DEV_AUTH=true` and send `x-dev-user-id`. The API will upsert that local-only user automatically. This bypass is only honored when `NODE_ENV=development`.

## Demo UI Flow

This UI uses deterministic local analysis only. It does not call an LLM and does not support PDF, DOCX, image upload, OCR, billing, or production auth providers.

1. Open `http://localhost:3000`.
2. Choose **Analyze a Contract**.
3. Enter a title and paste plain-text contract content, or use **Load sample contract**.
4. Submit the contract. The page creates the contract, queues analysis, and polls until the worker marks it `completed` or `failed`.
5. Review clause findings with risk level, confidence, explanation, quoted evidence, and the educational-only legal disclaimer.
6. Open **View Contracts** to see submitted demo contracts, open prior results, or delete a contract.

## Required Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by Prisma. |
| `AUTH_SECRET` | Auth.js secret for session/signature encryption. |
| `NEXTAUTH_URL` | Local or deployed app URL for Auth.js callbacks. |
| `ALLOW_DEV_AUTH` | Optional local-only bypass for API skeleton testing with `x-dev-user-id`. Never enable in production. |
| `REDIS_URL` | Redis connection string for BullMQ. |
| `S3_ENDPOINT` | S3-compatible endpoint, for example MinIO or cloud object storage. |
| `S3_REGION` | S3 region value. |
| `S3_BUCKET` | Bucket for encrypted contract files. |
| `S3_ACCESS_KEY_ID` | S3-compatible access key. |
| `S3_SECRET_ACCESS_KEY` | S3-compatible secret key. |
| `CONTRACT_FILE_ENCRYPTION_KEY` | Base64 encoded 32-byte key for AES-256-GCM file encryption and keyed document hashes. |
| `LLM_BASE_URL` | OpenAI-compatible API base URL. |
| `LLM_API_KEY` | API key for the selected LLM provider. |
| `LLM_MODEL` | Default model name for structured analysis. |

## Architecture Overview

The MVP is intentionally a single Next.js application with modular internals:

```text
Browser
  -> Next.js API routes
  -> Prisma/PostgreSQL for metadata and findings
  -> S3-compatible object storage for encrypted contract files
  -> Redis/BullMQ for asynchronous analysis work
  -> AI pipeline modules for extraction, segmentation, classification, scoring, explanations, and validation
```

Contract files are encrypted before storage. API routes enforce authenticated access and user ownership checks. Raw contract text must never be logged. Analysis output always includes the educational-only legal disclaimer.

## Current API Skeleton

- `POST /api/contracts` currently accepts JSON text-paste uploads:

  ```json
  {
    "title": "Client Services Agreement",
    "contentType": "text/plain",
    "plainText": "Contract text goes here..."
  }
  ```

- `GET /api/contracts`
- `GET /api/contracts/:id`
- `DELETE /api/contracts/:id`
- `POST /api/contracts/:id/analyze`
- `GET /api/contracts/:id/analysis`

The routes are wired as skeletons with validation, ownership checks, audit logging, and TODO-backed service boundaries for production upload, queue, and LLM behavior.

Analyze idempotency behavior:

- If the latest job is `queued` or `processing`, another analyze request reuses that job.
- If the latest job is `completed` or `failed`, another analyze request creates a new analysis version.
- The analysis endpoint returns findings only for the latest completed job, so old and new findings are not mixed.

## Local End-to-End Analysis Check

With Docker services, the web app, and the worker running, submit the sample plain-text contract fixture:

```bash
UPLOAD_BODY=$(node -e 'const fs = require("node:fs"); console.log(JSON.stringify({ title: "Sample Services Agreement", contentType: "text/plain", plainText: fs.readFileSync("examples/sample-contract.txt", "utf8") }));')

UPLOAD_RESPONSE=$(curl -sS -f -X POST http://localhost:3000/api/contracts \
  -H "content-type: application/json" \
  -H "x-dev-user-id: dev_user_1" \
  --data "$UPLOAD_BODY")

CONTRACT_ID=$(node -e 'const body = JSON.parse(process.argv[1]); if (!body.contract?.id) throw new Error(JSON.stringify(body)); console.log(body.contract.id);' "$UPLOAD_RESPONSE")
```

Trigger analysis:

```bash
curl -sS -f -X POST "http://localhost:3000/api/contracts/$CONTRACT_ID/analyze" \
  -H "x-dev-user-id: dev_user_1"
```

Give the worker a moment, then fetch persisted findings:

```bash
sleep 2

curl -sS -f "http://localhost:3000/api/contracts/$CONTRACT_ID/analysis" \
  -H "x-dev-user-id: dev_user_1" \
  | node -e 'const fs = require("node:fs"); console.log(JSON.stringify(JSON.parse(fs.readFileSync(0, "utf8")), null, 2));'
```

The analysis response includes the latest job status, persisted clause findings, confidence/risk values, and the educational-only legal disclaimer. It does not return the full raw contract text.

## Not Implemented Yet

- Real sign-in providers for Auth.js
- A full file upload UI and multipart upload flow for PDF, DOCX, and image OCR
- Production S3 bucket policies and key management
- Production BullMQ worker deployment
- Real OCR/PDF/DOCX extraction
- Real LLM prompt execution and provider selection
- Production-grade analysis quality beyond the deterministic MVP rules
- Billing or payment features, intentionally excluded from this MVP skeleton

## Legal Positioning

ClauseGuard must never claim to provide legal advice, legal conclusions, or guaranteed accuracy. It provides AI-generated contract insights for educational purposes only, with confidence scores and quoted evidence so users can decide when to seek professional review.
