---
title: Session 2 — Folder Structure & Documentation System
session: 2
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: Proposed complete folder structure and documentation system for ClauseGuard.
tags: [structure, docs, scaffolding]
---

# Session 2 — Folder Structure & Documentation System

## Prompt

<!-- Paste original prompt here -->

This is Session 2. In Session 1, we created a pre-development plan for ClauseGuard — an AI-powered contract reviewer for freelancers and small businesses. That session included:

Product vision, value proposition, and target users
Core features, MVP definition, and phased roadmap
User flow, AI considerations, monetization, risk analysis, KPIs, and recommended next steps
Notes on Claude behavior, security, and AI principles

All Session 1 content is saved in the conversations/session-1.md file.

Your Role for This Session:
Act as a documentation strategist, startup planner, and AI system architect. Your goal is to organize all planning, prompts, responses, and context into a well-structured documentation system that will support:

Ongoing development
Future prompts and AI responses
Context tracking across multiple sessions

Tasks:

Propose a complete folder structure for the ClauseGuard project, including:
Documentation (docs/)
Conversation logs (conversations/)
AI models or processing scripts (ai/)
Code stubs or future development placeholders (backend/, mobile/)
Any other subfolders you think are necessary
Define the exact .md files to create in each folder. For each file, describe:
Purpose
What content goes inside
Any templates or structure to maintain consistency (e.g., prompt / context / response format)
Organize Session 1 content into the proposed system:
Suggest which files it should go into (docs/product.md, docs/roadmap.md, docs/features.md, etc.)
Recommend any splitting or summarization to improve readability and maintainability
Provide templates for future conversation .md files, so each new session can be logged consistently:
Example layout for prompt, context, response, notes/actions
Optional: Include a README.md for the docs or project root that explains the folder purpose and usage conventions for future reference.

Requirements:

Be realistic, actionable, and clear.
Use headings, bullet points, and tables where appropriate.
Suggest naming conventions for folders and files that make AI and human collaboration easier.
Ensure the system supports multiple sessions without losing context.

This prompt does not ask Claude to generate code. Its output should be a fully thought-out documentation and folder system, ready for you to implement and populate.

## Response

<!-- Paste Claude's response here -->

ClauseGuard Documentation & Folder System
Below is a complete, implementation-ready documentation architecture designed for multi-session AI collaboration and long-term maintainability.

1. Proposed Folder Structure

/clauseguard
├── README.md
├── CLAUDE.md (already exists)
│
├── docs/ → Product & strategy knowledge base
│ ├── README.md
│ ├── product/
│ │ ├── vision.md
│ │ ├── target-users.md
│ │ ├── value-proposition.md
│ │ └── principles.md
│ ├── features/
│ │ ├── mvp.md
│ │ ├── future-features.md
│ │ └── user-flow.md
│ ├── roadmap/
│ │ ├── phases.md
│ │ ├── milestones.md
│ │ └── kpis.md
│ ├── ai/
│ │ ├── pipeline.md
│ │ ├── clause-categories.md
│ │ ├── risk-scoring.md
│ │ ├── prompt-design.md
│ │ └── accuracy-safeguards.md
│ ├── architecture/
│ │ ├── system-overview.md
│ │ ├── backend.md
│ │ ├── mobile.md
│ │ └── data-models.md
│ ├── security/
│ │ ├── security.md
│ │ ├── privacy.md
│ │ └── legal-disclaimer.md
│ ├── business/
│ │ ├── monetization.md
│ │ ├── cost-strategy.md
│ │ └── market-analysis.md
│ └── risks/
│ └── risk-register.md
│
├── conversations/ → Session-by-session history
│ ├── README.md
│ ├── \_template.md
│ ├── index.md
│ ├── session-1.md (already exists)
│ └── session-2.md (this session)
│
├── prompts/ → Reusable prompt library
│ ├── README.md
│ ├── \_template.md
│ ├── clause-classification.md
│ ├── risk-scoring.md
│ ├── explanation-generation.md
│ └── summarization.md
│
├── ai/ → AI logic & processing
│ ├── README.md
│ ├── pipeline/
│ ├── models/
│ ├── prompts/
│ └── evaluation/
│
├── backend/ → Backend API stubs
│ ├── README.md
│ ├── api/
│ ├── models/
│ ├── services/
│ └── tests/
│
├── mobile/ → Mobile app stubs
│ ├── README.md
│ ├── screens/
│ ├── components/
│ └── services/
│
└── decisions/ → Architecture Decision Records
├── README.md
├── \_template.md
└── ADR-0001-example.md 2. File-by-File Specification
Root
File Purpose Contents
README.md Project entry point Overview, folder map, usage conventions, how Claude should navigate the repo
CLAUDE.md Claude behavior rules (exists)
docs/product/
File Purpose
vision.md Mission statement, long-term vision, success definition
target-users.md Primary/secondary personas, pain points, jobs-to-be-done
value-proposition.md Core value, differentiation, positioning
principles.md Product principles (security, privacy, explainability, etc.)
docs/features/
File Purpose
mvp.md MVP scope — what's in, what's out, acceptance criteria
future-features.md Post-MVP backlog with rationale
user-flow.md End-to-end flows: upload → analysis → review
docs/roadmap/
File Purpose
phases.md Phase 1/2/3 breakdown
milestones.md Key deliverables and checkpoints
kpis.md Success metrics, activation, retention, accuracy targets
docs/ai/
File Purpose
pipeline.md 9-stage processing pipeline
clause-categories.md Taxonomy of detectable clauses
risk-scoring.md 0–100 scoring model, factors, thresholds
prompt-design.md Prompt construction rules, structured output formats
accuracy-safeguards.md Hallucination mitigation, confidence scoring, uncertainty flags
docs/architecture/
File Purpose
system-overview.md High-level diagram: mobile + backend + AI
backend.md API responsibilities, endpoints, job queue
mobile.md Screens, responsibilities, state management
data-models.md User, Contract, Clause, Analysis, Subscription schemas
docs/security/
File Purpose
security.md Encryption, auth, access control, logging rules
privacy.md Data retention, deletion, user rights
legal-disclaimer.md Required disclaimer wording & placement
docs/business/
File Purpose
monetization.md Pricing tiers, billing model
cost-strategy.md AI cost controls, caching, model selection
market-analysis.md Competitors, positioning
docs/risks/
File Purpose
risk-register.md Legal, technical, product, business risks w/ mitigations
conversations/
File Purpose
index.md Chronological index of all sessions w/ one-line summaries
\_template.md Standard session template (see §4)
session-N.md Individual session logs
prompts/
File Purpose
\_template.md Standard reusable-prompt template
clause-classification.md Prompt for identifying clause types
risk-scoring.md Prompt for assigning risk scores
explanation-generation.md Prompt for plain-language explanations
summarization.md Prompt for contract summaries
decisions/
File Purpose
\_template.md ADR template (context/decision/consequences)
ADR-NNNN-\*.md One file per architectural decision 3. Organizing Session 1 Content
Split conversations/session-1.md content into the docs system as follows:

Session 1 Topic Destination File(s)
Product vision & value prop docs/product/vision.md, docs/product/value-proposition.md
Target users docs/product/target-users.md
Core features & MVP docs/features/mvp.md, docs/features/future-features.md
Phased roadmap docs/roadmap/phases.md, docs/roadmap/milestones.md
User flow docs/features/user-flow.md
AI considerations docs/ai/pipeline.md, docs/ai/prompt-design.md, docs/ai/accuracy-safeguards.md
Monetization docs/business/monetization.md
Risk analysis docs/risks/risk-register.md
KPIs docs/roadmap/kpis.md
Next steps conversations/session-1.md (keep as-is) + docs/roadmap/milestones.md
Claude behavior / security / AI principles Already in CLAUDE.md — cross-reference only
Rule: Keep conversations/session-1.md untouched as the raw log. The docs/ files are the curated, canonical knowledge; conversations are the source history.

4. Templates
   4.1 Conversation Session Template — conversations/\_template.md

---

session: N
date: YYYY-MM-DD
role: [e.g., Documentation Strategist]
status: [draft | final]
tags: [planning, ai, architecture]

---

# Session N — <Short Title>

## 1. Context

- Prior sessions referenced:
- Relevant docs/ files:
- Goal of this session:

## 2. Prompt

> Paste the exact user prompt here.

## 3. Response Summary

Short TL;DR of Claude's response (3–5 bullets).

## 4. Full Response

Full structured answer.

## 5. Decisions Made

- Decision 1 →
- Decision 2 →

## 6. Action Items

- [ ] Task 1 — owner — due
- [ ] Task 2

## 7. Docs Updated

- `docs/...` ← what changed
- New ADR: `decisions/ADR-NNNN-*.md`

## 8. Open Questions / Notes

4.2 Reusable Prompt Template — prompts/\_template.md

---

name: <prompt-name>
purpose: <one line>
inputs: [clause_text, contract_metadata]
outputs: [json schema reference]
model: <e.g., claude-haiku-4-5 | claude-sonnet-4-6>
version: 1.0

---

# <Prompt Name>

## Purpose

## System Prompt

## User Prompt Template

## Expected Output (JSON)

## Examples

## Change Log

4.3 ADR Template — decisions/\_template.md

# ADR-NNNN: <Title>

- Status: [proposed | accepted | superseded]
- Date: YYYY-MM-DD

## Context

## Decision

## Alternatives Considered

## Consequences

4.4 Doc Page Template (for docs/\*_/_.md)

---

title: <Page Title>
last_updated: YYYY-MM-DD
source_sessions: [1, 2]
status: [draft | stable]

---

# <Title>

## Summary

## Details

## Related

- Linked docs
- Source conversations

5. Root README.md (proposed content)

# ClauseGuard

AI-powered contract insight tool for freelancers and small businesses.

> AI-generated contract insights for educational purposes only. Not legal advice.

## Repository Layout

| Folder         | Purpose                                                   |
| -------------- | --------------------------------------------------------- |
| docs/          | Curated product, AI, architecture, and business knowledge |
| conversations/ | Raw session logs (chronological)                          |
| prompts/       | Reusable AI prompt library                                |
| ai/            | AI pipeline code & evaluation                             |
| backend/       | Backend API                                               |
| mobile/        | Mobile app                                                |
| decisions/     | Architecture Decision Records                             |
| CLAUDE.md      | Claude behavior rules                                     |

## Conventions

- **Docs** = canonical knowledge. **Conversations** = historical source.
- Filenames: `kebab-case.md`. Sessions: `session-N.md`. ADRs: `ADR-NNNN-title.md`.
- Every doc has YAML frontmatter with `last_updated` and `source_sessions`.
- Every new session starts from `conversations/_template.md`.
- When a session produces new canonical info, update the relevant `docs/` file AND reference the session in `source_sessions`.

## How Claude Should Use This Repo

1. Read `CLAUDE.md` for behavior rules.
2. Read `conversations/index.md` for history.
3. Read relevant `docs/` subfolder for current canonical state.
4. Log new work under `conversations/session-N.md`.
5. Update `docs/` with any new canonical decisions.
6. Naming Conventions
   Artifact Convention Example
   Folders lowercase, singular topic docs/ai/
   Doc files kebab-case.md risk-scoring.md
   Sessions session-N.md session-2.md
   Prompts kebab-case.md clause-classification.md
   ADRs ADR-NNNN-kebab.md ADR-0003-use-vector-cache.md
   Templates \_template.md (underscore prefix = ignored/meta) \_template.md
7. Multi-Session Continuity Rules
   Start every session by reading conversations/index.md + relevant docs/.
   End every session by updating: (a) conversations/session-N.md, (b) conversations/index.md, (c) any affected docs/ files, (d) new ADRs if decisions were made.
   docs/ is the source of truth for current state. Conversations are append-only history.
   Frontmatter source_sessions links every doc back to the sessions that shaped it — preserving traceability without bloating the doc itself.
   Summaries over re-reads: conversations/index.md holds one-line summaries so Claude can scan history cheaply.
8. Recommended Next Actions
   Create the folder skeleton above (empty files with frontmatter).
   Split conversations/session-1.md into the docs/ files per §3.
   Populate conversations/index.md with Sessions 1 & 2.
   Save this session as conversations/session-2.md using the template.
   Commit README.md at the root.

## Key Takeaways

## Follow-ups
