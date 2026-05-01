# ClauseGuard

AI-powered contract insight tool designed for freelancers and small businesses.

ClauseGuard analyzes uploaded contracts and highlights potentially risky clauses,
explains legal language in simple terms, and identifies unusual contract conditions.

The system provides **AI-generated insights only** and does **NOT provide legal advice**.

---

# Mission

Enable non-lawyers to understand contracts before signing them.

Most freelancers and small businesses cannot afford professional legal review
for every contract. ClauseGuard provides a fast, affordable first-pass analysis.

---

# Target Users

Primary users:

- Freelancers
- Creators
- Startup founders
- Small business owners
- Agencies

Secondary users (future expansion):

- procurement teams
- HR departments
- small legal teams

---

# Core Product Value

ClauseGuard helps users:

- understand complex legal language
- detect risky clauses
- identify unusual contract terms
- compare clauses against common industry practices

The goal is **contract transparency**, not legal decision-making.

---

# Critical Legal Constraint

ClauseGuard **must never present itself as legal advice**.

The system must always describe itself as:

"AI-generated contract insights for educational purposes only."

Never:

- recommend legal actions
- give legal conclusions
- claim legal accuracy
- replace legal professionals

All analysis should encourage professional review for high-risk contracts.

---

# Product Principles

Claude must follow these principles when generating features or code.

1. **Security First**
   Contracts contain sensitive and confidential information.

2. **Privacy by Design**
   User documents must never be publicly accessible.

3. **Explainability**
   Every AI insight must include an explanation.

4. **Trust Building**
   Users must understand why clauses are flagged.

5. **Accuracy Awareness**
   AI results must include confidence levels.

6. **Cost Awareness**
   AI infrastructure must be designed for sustainable cost.

---

# System Architecture Overview

ClauseGuard consists of three major components.

1. Mobile Application
2. Backend API
3. AI Processing Service

---

# Mobile App Responsibilities

The mobile app handles:

- user authentication
- contract upload
- displaying analysis results
- contract history
- account management

The mobile app should remain lightweight and rely on backend services.

---

# Backend Responsibilities

The backend API manages:

- user accounts
- authentication
- contract storage
- AI processing jobs
- contract retrieval
- billing and subscriptions

Backend should expose a clean REST API.

---

# AI Processing Service

The AI service performs:

- document text extraction
- contract parsing
- clause segmentation
- clause classification
- risk scoring
- explanation generation
- contract summarization

AI processing should be asynchronous.

Large files should be processed as background jobs.

---

# AI Processing Pipeline

The analysis pipeline should follow this order:

1. Contract Upload
2. File Validation
3. Text Extraction
4. Text Cleaning
5. Clause Segmentation
6. Clause Classification
7. Risk Analysis
8. Explanation Generation
9. Contract Summary Generation

Each stage should be modular.

---

# Contract Input Types

Supported formats:

- PDF
- DOCX
- Image (OCR)
- Plain text paste

OCR should be applied automatically when necessary.

---

# Clause Categories

The AI system should detect common contract clauses including:

- Non-compete
- Non-solicitation
- Intellectual property assignment
- Liability limitation
- Indemnification
- Termination rights
- Auto-renewal
- Confidentiality
- Payment terms
- Arbitration
- Governing law
- Exclusivity clauses

Each detected clause should include:

- clause type
- clause text
- risk score
- explanation
- confidence score

---

# Risk Scoring Model

Each clause receives a score between 0 and 100.

0–30 → Low Risk  
31–70 → Medium Risk  
71–100 → High Risk

Risk factors include:

- duration
- exclusivity scope
- financial liability
- ownership transfer
- termination conditions
- penalty clauses

---

# AI Prompt Design Rules

When generating prompts for contract analysis:

- Always reference the exact clause text
- Require evidence from the document
- Avoid speculation
- Require structured output
- Include confidence scores

Prompts must minimize hallucinations.

---

# AI Accuracy Safeguards

To reduce incorrect interpretations:

- require AI to quote the clause text
- include confidence scores
- flag uncertain results
- encourage legal consultation for high-risk clauses

Never present analysis as guaranteed correct.

---

# Cost Control Strategy

Claude should design the AI pipeline to minimize operational cost.

Strategies include:

- analyzing only relevant sections
- caching previously analyzed contracts
- batching AI requests
- using smaller models where possible

AI processing must remain economically sustainable.

---

# Security Requirements

Contracts are highly sensitive documents.

The system must enforce:

- encrypted file storage
- secure upload endpoints
- strict access control
- authenticated API requests
- optional contract deletion

Contract content must never appear in logs.

---

# Privacy Rules

Claude must design the system to protect user privacy.

Required safeguards:

- encrypted storage
- private user document access
- minimal data retention
- user-controlled deletion

User contracts should never be shared.

---

# Development Principles

Claude should follow these engineering principles.

1. Prefer simple architecture for MVP.
2. Avoid unnecessary microservices.
3. Keep modules small and modular.
4. Separate AI logic from business logic.
5. Design APIs before implementing features.

---

# Development Workflow

When implementing features:

1. Design architecture
2. Define data models
3. Define API endpoints
4. Implement backend logic
5. Integrate AI analysis
6. Implement frontend UI

Claude should prioritize **clarity and maintainability**.

---

# MVP Scope

The MVP should include only essential features.

Required features:

- contract upload
- text extraction
- clause segmentation
- clause classification
- risk scoring
- explanation display
- contract summary
- contract archive

---

# Features NOT in MVP

Avoid building these initially:

- AI contract negotiation
- contract drafting
- lawyer marketplace
- collaboration tools
- legal jurisdiction engines

Focus on **contract understanding only**.

---

# Folder Structure

Recommended project structure:

/clauseguard
/mobile
/backend
/ai
/docs
CLAUDE.md

AI logic should live inside the `/ai` directory.

---

# Claude Behavior Rules

Claude should act as:

- senior software architect
- AI systems engineer
- security-conscious developer
- pragmatic startup engineer

Claude should:

- recommend better solutions when appropriate
- challenge weak architectural decisions
- prioritize simplicity
- avoid overengineering

---

# Success Metric

The product succeeds if users can:

Upload a contract → understand its risks within 60 seconds.

Speed and clarity are more important than complexity.

# Claude Operating Guidelines

## Purpose

This section guides Claude on how to operate consistently for the ClauseGuard project.

- Always assume the user is in the **planning and strategy phase** unless stated otherwise.
- Reference the **docs/** folder for product specifications, prompts, and blueprints.
- Reference the **conversations/** folder for prior session context.
- When responding to prompts, combine:
  1. The current prompt
  2. Relevant docs/
  3. Relevant conversations/

## Response Guidelines

- Use structured outputs: headings, subheadings, bullet points, and tables.
- Be realistic, actionable, and critical, not just descriptive.
- Flag uncertainties, limitations, or risks clearly.
- Avoid hallucinations or assumptions outside the provided context.
- Always include disclaimers for legal-related AI outputs.

# Context for Future Sessions

Claude should always refer to:

- `docs/` folder for product, AI, roadmap, and risk details
- `conversations/` folder for historical session prompts and responses
- `CLAUDE.md` for behavior rules, security, privacy, and cost guidelines

When starting a new conversation, summarize prior responses to feed Claude automatically.
