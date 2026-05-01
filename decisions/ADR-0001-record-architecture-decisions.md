---
id: ADR-0001
title: Record Architecture Decisions
status: accepted
date: 2026-04-08
deciders: [founder]
tags: [process]
---

# ADR-0001: Record Architecture Decisions

## Context
ClauseGuard needs a durable log of architectural choices.

## Decision
Use ADRs stored in `/decisions`, one file per decision, based on `_template.md`.

## Consequences
- Transparent history of trade-offs
- Easier onboarding and Claude context

## Alternatives Considered
- Ad-hoc notes in docs/
