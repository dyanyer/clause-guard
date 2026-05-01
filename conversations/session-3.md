---
title: Session 3 — Create ClaudeGuard project scaffold with documentation
session: 3
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: Executed the ClauseGuard scaffold script on Windows.
tags: [windows, scaffold, bash, git-bash, wsl, powershell, setup]
---

# Session 3 — Create ClaudeGuard project scaffold with documentation

## Prompt

We are continuing the ClauseGuard pre-development planning.

Context:

Session 1 captured the product vision, target users, MVP features, AI considerations, roadmap, KPIs, and next steps.
Session 2 proposed a complete folder structure and documentation system for the project.
I have added the full prompt and response from Session 2 in conversations/session-2.md.

Goal of this session:

Generate a scaffolded folder structure with all .md files, frontmatter from templates, and placeholder content for sessions and ADRs.
Prepare the project for easy population of canonical docs from conversation logs.
Make sure the scaffold matches the structure in Session 2, including docs/, prompts/, conversations/, ai/, backend/, mobile/, decisions/, CLAUDE.md, and root README.md.

Instructions for Claude:

Generate a ready-to-use folder/file scaffold (JSON tree or shell script with mkdir/touch).
Include YAML frontmatter in all .md files using templates.
Include placeholders for session-1.md and session-2.md.
Include \_template.md files exactly as described in Session 2.
Do not add any code yet, only the folder structure and starter docs.
Output should be complete and copy-paste ready so I can create the structure locally.

## Response

Below is a copy-paste ready bash script. Run it from the ClauseGuard project root. It creates all folders, \_template.md files with YAML frontmatter, placeholder session-1.md / session-2.md, and starter docs — no code.

#!/usr/bin/env bash
set -e

# ---------- Directories ----------

mkdir -p docs/{product,ai,architecture,security,roadmap,risks,kpis}
mkdir -p prompts/{analysis,classification,risk,summary}
mkdir -p conversations
mkdir -p decisions
mkdir -p ai/{pipeline,models,prompts,evaluation}
mkdir -p backend/{api,services,models,jobs}
mkdir -p mobile/{screens,components,state}

# ---------- Helper ----------

write() { mkdir -p "$(dirname "$1")"; cat > "$1"; }

# ---------- Root ----------

## write README.md <<'EOF'

title: ClauseGuard
description: AI-powered contract insight tool for freelancers and small businesses.
status: planning
owner: founder
last_updated: 2026-04-08

---

# ClauseGuard

AI-generated contract insights for educational purposes only. **Not legal advice.**

See [CLAUDE.md](CLAUDE.md) for operating guidelines and [docs/](docs/) for specs.
EOF

# ---------- docs/\_template.md ----------

## write docs/\_template.md <<'EOF'

title: <Document Title>
description: <One-line summary>
category: <product|ai|architecture|security|roadmap|risks|kpis>
status: draft
owner: <name>
created: 2026-04-08
last_updated: 2026-04-08
tags: []

---

# <Document Title>

## Summary

## Details

## Open Questions

EOF

# ---------- docs section stubs ----------

for section in product ai architecture security roadmap risks kpis; do
write "docs/$section/README.md" <<EOF

---

title: ${section^} Docs
description: Canonical ${section} documentation for ClauseGuard.
category: ${section}
status: draft
owner: founder
created: 2026-04-08
last_updated: 2026-04-08

---

# ${section^}

Canonical ${section} docs live here. Copy \`docs/\_template.md\` for new entries.
EOF
done

# ---------- prompts/\_template.md ----------

## write prompts/\_template.md <<'EOF'

title: <Prompt Title>
description: <What this prompt does>
stage: <analysis|classification|risk|summary>
model: <target model>
version: 0.1.0
status: draft
created: 2026-04-08
last_updated: 2026-04-08

---

# <Prompt Title>

## Purpose

## Inputs

## Output Schema

## Prompt Body

## Notes

EOF

for stage in analysis classification risk summary; do
write "prompts/$stage/README.md" <<EOF

---

title: ${stage^} Prompts
description: Prompts for the ${stage} stage of the AI pipeline.
stage: ${stage}
status: draft
last_updated: 2026-04-08

---

# ${stage^} Prompts

EOF
done

# ---------- conversations ----------

## write conversations/\_template.md <<'EOF'

title: Session <N> — <Topic>
session: <N>
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: <One-line summary>
tags: []

---

# Session <N> — <Topic>

## Prompt

## Response

## Key Takeaways

## Follow-ups

EOF

## write conversations/session-1.md <<'EOF'

title: Session 1 — Product Vision & MVP
session: 1
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: Captured product vision, target users, MVP features, AI considerations, roadmap, KPIs, next steps.
tags: [vision, mvp, roadmap, kpis]

---

# Session 1 — Product Vision & MVP

## Prompt

<!-- Paste original prompt here -->

## Response

<!-- Paste Claude's response here -->

## Key Takeaways

- Product vision
- Target users
- MVP features
- AI considerations
- Roadmap
- KPIs
- Next steps

## Follow-ups

EOF

## write conversations/session-2.md <<'EOF'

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

## Response

<!-- Paste Claude's response here -->

## Key Takeaways

## Follow-ups

EOF

# ---------- decisions (ADRs) ----------

## write decisions/\_template.md <<'EOF'

id: ADR-<NNNN>
title: <Decision Title>
status: proposed
date: 2026-04-08
deciders: [founder]
tags: []

---

# ADR-<NNNN>: <Decision Title>

## Context

## Decision

## Consequences

## Alternatives Considered

EOF

## write decisions/ADR-0001-record-architecture-decisions.md <<'EOF'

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
  EOF

# ---------- ai / backend / mobile READMEs ----------

for area in ai backend mobile; do
write "$area/README.md" <<EOF

---

title: ${area^} Module
description: ${area^} code and specs for ClauseGuard. Scaffold only — no code yet.
status: scaffold
last_updated: 2026-04-08

---

# ${area^}

Placeholder. See \`docs/architecture/\` for design.
EOF
done

for sub in ai/pipeline ai/models ai/prompts ai/evaluation \
 backend/api backend/services backend/models backend/jobs \
 mobile/screens mobile/components mobile/state; do
write "$sub/.gitkeep" <<EOF
EOF
done

echo "ClauseGuard scaffold created."
Resulting tree:

clauseguard/
├── CLAUDE.md (already exists)
├── README.md
├── docs/
│ ├── \_template.md
│ ├── product/README.md
│ ├── ai/README.md
│ ├── architecture/README.md
│ ├── security/README.md
│ ├── roadmap/README.md
│ ├── risks/README.md
│ └── kpis/README.md
├── prompts/
│ ├── \_template.md
│ ├── analysis/README.md
│ ├── classification/README.md
│ ├── risk/README.md
│ └── summary/README.md
├── conversations/
│ ├── \_template.md
│ ├── session-1.md
│ └── session-2.md
├── decisions/
│ ├── \_template.md
│ └── ADR-0001-record-architecture-decisions.md
├── ai/{pipeline,models,prompts,evaluation}/
├── backend/{api,services,models,jobs}/
└── mobile/{screens,components,state}/
Save as scaffold.sh, run bash scaffold.sh from the project root. Want me to execute it here directly?

## Key Takeaways

Scaffold script creates all folders, \_template.md files, starter docs, session logs, and ADRs.

## Follow-ups
