---
id: ADR-0004
title: Standardized Clause Classification Taxonomy
status: accepted
date: 2026-04-08
deciders: [founder]
tags: [ai, taxonomy]
---

# ADR-0004: Clause Classification Taxonomy

## Context

ClauseGuard must detect and analyze common contractual provisions affecting freelancers and small businesses.

## Decision

The system will use a standardized taxonomy of 15 clause categories including:

- IP Assignment
- Non-Compete
- Non-Solicitation
- Confidentiality
- Limitation of Liability
- Indemnification
- Termination
- Auto-Renewal
- Payment Terms
- Late Fees
- Exclusivity
- Arbitration
- Governing Law
- Warranty
- Unilateral Modification

Each clause classification will produce a primary category and optional secondary categories.

## Consequences

Pros

- Consistent analysis
- Structured risk scoring
- Easier model training
- Predictable UI categories

Cons

- Some clauses span multiple categories
- Requires segmentation accuracy
