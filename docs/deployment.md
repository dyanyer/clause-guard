# ClauseGuard — Private Demo Deployment Guide

This guide covers deploying ClauseGuard as a private demo environment.
It is **not** a public production deployment guide.

---

## Recommended Architecture

```
┌─────────────────────┐      ┌──────────────┐
│  Next.js web/API    │─────▶│  PostgreSQL   │
│  (Render / Railway) │      │  (managed)    │
└────────┬────────────┘      └──────────────┘
         │
         │ BullMQ queue     ┌──────────────┐
         ├─────────────────▶│  Redis       │
         │                  │  (managed)   │
         │                  └──────────────┘
┌────────▼────────────┐
│  Analysis worker    │      ┌──────────────┐
│  (separate process  │─────▶│  S3-compat.  │
│   / background job) │      │  object store│
└─────────────────────┘      └──────────────┘
```

### Recommended services for private demo

| Service | Recommendation |
|---|---|
| Hosting | [Railway](https://railway.app) or [Render](https://render.com) |
| Database | Railway PostgreSQL or Render PostgreSQL (managed) |
| Redis | Railway Redis or Render Redis (managed) |
| Object storage | [Tigris](https://www.tigrisdata.com) (S3-compatible, generous free tier) or AWS S3 |

Railway is the simplest option: it can deploy both the web process and the worker process from the same repo with separate start commands.

---

## Required Environment Variables

Set these in your hosting platform's environment configuration.
**Never commit `.env` with real secrets.**

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string from managed DB |
| `AUTH_SECRET` | Yes | `openssl rand -hex 32` |
| `NEXTAUTH_URL` | Yes | Full deployed URL, e.g. `https://clauseguard.example.com` |
| `REDIS_URL` | Yes | Redis connection string from managed Redis |
| `S3_ENDPOINT` | Yes | e.g. `https://fly.storage.tigris.dev` for Tigris |
| `S3_REGION` | Yes | e.g. `auto` (Tigris) or `us-east-1` (AWS) |
| `S3_BUCKET` | Yes | Bucket name (create in your S3 provider) |
| `S3_ACCESS_KEY_ID` | Yes | S3 access key |
| `S3_SECRET_ACCESS_KEY` | Yes | S3 secret key |
| `CONTRACT_FILE_ENCRYPTION_KEY` | Yes | `openssl rand -base64 32` — store securely |
| `DEMO_ACCESS_TOKEN` | Recommended | `openssl rand -hex 24` — password-gates all routes |
| `NODE_ENV` | Yes | Set to `production` |
| `ALLOW_DEV_AUTH` | Must NOT be set | Never set in deployment — omit entirely |
| `LLM_API_KEY` | Optional | Not used by deterministic MVP pipeline |
| `LLM_BASE_URL` | Optional | Not used by deterministic MVP pipeline |
| `LLM_MODEL` | Optional | Not used by deterministic MVP pipeline |

---

## Pre-Deployment Checklist

- [ ] Generate a fresh `CONTRACT_FILE_ENCRYPTION_KEY`: `openssl rand -base64 32`
- [ ] Generate a fresh `AUTH_SECRET`: `openssl rand -hex 32`
- [ ] Generate a fresh `DEMO_ACCESS_TOKEN`: `openssl rand -hex 24`
- [ ] Create the S3 bucket and confirm private access (no public reads)
- [ ] Set `ALLOW_DEV_AUTH` to nothing — do not include it in production env
- [ ] Confirm `NODE_ENV=production` is set
- [ ] Confirm `NEXTAUTH_URL` matches the actual deployed URL

---

## Database Migration

Run once before the first deployment (or after schema changes):

```bash
npm run prisma:deploy
```

This runs `prisma migrate deploy`, which applies any pending migration files.
It is safe to run on each deploy; migrations are idempotent.

**Do not use `prisma db push` in deployed environments.** Use it only in local development.

---

## Start Commands

### Web process (Next.js)

```bash
npm run build && npm start
```

Or as two separate steps (recommended for Railway/Render):
- **Build command:** `npm run build`
- **Start command:** `npm start`

The web process serves the Next.js app and all API routes on port 3000 (or `PORT` env if set by the host).

### Worker process (BullMQ analysis worker)

```bash
npm run worker
```

This starts `tsx src/workers/analysis-worker.ts`. It validates required environment variables on startup and exits with a non-zero code if any are missing.

On Railway: add a second service pointing to the same repo with start command `npm run worker`.
On Render: add a Background Worker service with start command `npm run worker`.

---

## Health Check

```
GET /api/health
```

Returns `200 { "ok": true }` when all required environment variables are present.
Returns `503 { "ok": false, "error": "misconfigured", "missing": [...] }` if any are missing.

Configure your hosting platform to use this endpoint as the health check.

---

## Private Demo Access Gate

If `DEMO_ACCESS_TOKEN` is set:

- All browser routes redirect to `/demo-login` unless the user has a valid `demo_token` cookie.
- All API routes return `401` unless the request carries the cookie or an `Authorization: Bearer <token>` header.
- Share the token value with demo users. They enter it at `/demo-login` and are granted a 7-day session cookie.

To access the API directly (e.g. curl):

```bash
curl -H "Authorization: Bearer <your-token>" https://clauseguard.example.com/api/health
```

---

## Rollback Notes

- **Database rollback:** Prisma does not generate down migrations automatically. To roll back a schema change, either restore the managed DB from a snapshot or write a manual revert migration.
- **App rollback:** Redeploy the previous git commit. The web and worker processes must be on the same version.
- **Encryption key change:** Changing `CONTRACT_FILE_ENCRYPTION_KEY` will make all previously stored contracts unreadable. Do not rotate this key without a migration plan.

---

## Known Limitations (Private Demo)

- **Text-only uploads:** Only plain-text contract paste is supported. No PDF, DOCX, or image upload.
- **Deterministic analysis only:** No LLM calls. Analysis uses rule-based keyword matching.
- **No production auth providers:** No Google, GitHub, or email sign-in is configured. The demo relies on the `DEMO_ACCESS_TOKEN` gate at the hosting layer.
- **No billing:** No payment or subscription features.
- **No file size limits at the hosting layer:** Next.js default request size limits apply (~4 MB body).
- **Worker not auto-scaled:** A single worker process handles all analysis jobs. Sufficient for low-volume demo traffic.

---

## Example: Deploying on Railway

1. Push the repo to GitHub.
2. Create a new Railway project and link the GitHub repo.
3. Add a **PostgreSQL** and a **Redis** service from the Railway plugin catalog.
4. Add a Tigris bucket (or use Railway's volume + MinIO if you prefer self-hosted).
5. In the Next.js service, set all environment variables from the table above.
6. Set **Start Command** to `npm start` and **Build Command** to `npm run build && npm run prisma:deploy`.
7. Add a second Railway service ("worker") with **Start Command** `npm run worker` and the same environment variables.
8. Deploy.

Railway will expose the web service on a public HTTPS URL. Point `NEXTAUTH_URL` to that URL.

---

## Example: Deploying on Render

1. Create a **Web Service** from the GitHub repo.
   - Build command: `npm install && npm run build`
   - Start command: `npm run prisma:deploy && npm start`
2. Create a **Background Worker** from the same repo.
   - Start command: `npm run worker`
3. Add a **PostgreSQL** and a **Redis** managed service.
4. Set all environment variables in both services.
5. Set the health check path to `/api/health`.
