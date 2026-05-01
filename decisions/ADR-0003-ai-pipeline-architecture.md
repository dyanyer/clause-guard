---
id: ADR-0003
title: Modular AI Processing Pipeline
status: accepted
date: 2026-04-08
deciders: [founder]
tags: [ai, architecture]
---

# ADR-0003: Modular AI Pipeline

## Context

ClauseGuard must analyze contracts using multiple AI steps including clause segmentation, classification, risk detection, and explanation generation.

## Decision

The system will use a multi-stage asynchronous pipeline:

1. Contract ingestion
2. Text extraction
3. Cleaning and normalization
4. Clause segmentation
5. Clause classification
6. Risk detection
7. Insight generation
8. Summary generation

Each stage passes a PipelineContext object.

## Consequences

Pros

- modular design
- easier testing
- stage-level retries
- cheaper AI usage via batching

Cons

- more orchestration complexity
