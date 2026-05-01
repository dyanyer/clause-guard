---
title: Session 6 — Clause Classification Taxonomy
session: 6
date: 2026-04-08
participants: [founder, claude]
status: raw
summary: Designed the clause classification taxonomy used by the AI system.
tags: [ai, classification, taxonomy]
---

# Session 6 — Clause Classification Taxonomy

## Prompt

You are ClauseGuard’s AI architect.

Using the pipeline architecture we designed, define the clause classification system.

Design the full taxonomy of contract clauses that ClauseGuard should detect.

Requirements:

1. Provide 10–15 clause categories relevant to freelancers and small businesses.
2. For each category define:
   - name
   - description
   - typical patterns in contracts
   - risk signals

3. Provide examples of real clause wording.
4. Specify how the classification prompt should identify them.
5. Define edge cases and ambiguous clauses.

Output the result as a structured taxonomy suitable for implementation.

## Response

ClauseGuard Clause Classification Taxonomy
A structured taxonomy for the Clause Classification stage of the AI pipeline (Stage 6). Designed for freelancers, creators, and small businesses.

1. Taxonomy Overview

# Category ID Name Default Risk Bias

1 IP_ASSIGNMENT Intellectual Property Assignment High
2 NON_COMPETE Non-Compete High
3 NON_SOLICIT Non-Solicitation Medium
4 CONFIDENTIALITY Confidentiality / NDA Medium
5 LIABILITY_LIMIT Limitation of Liability High
6 INDEMNIFICATION Indemnification High
7 TERMINATION Termination Rights Medium
8 AUTO_RENEWAL Auto-Renewal Medium
9 PAYMENT_TERMS Payment Terms Medium
10 LATE_FEES Late Fees & Penalties Low–Medium
11 EXCLUSIVITY Exclusivity High
12 ARBITRATION Arbitration & Dispute Resolution Medium
13 GOVERNING_LAW Governing Law & Jurisdiction Low–Medium
14 WARRANTY Warranties & Disclaimers Medium
15 MODIFICATION Unilateral Modification Rights High 2. Category Definitions

1. IP_ASSIGNMENT — Intellectual Property Assignment
   Description: Transfers ownership of work product, inventions, or creative output from one party to another.
   Typical patterns: "work made for hire", "hereby assigns all right, title and interest", "irrevocably transfers", "including all moral rights".
   Risk signals:
   Assignment of pre-existing IP
   Worldwide, perpetual, irrevocable transfer
   Includes derivative works and future works
   Waiver of moral rights
   Example: "Contractor hereby irrevocably assigns to Client all right, title, and interest, including all intellectual property rights, in and to any and all work product, whether created before or during the term of this Agreement."
2. NON_COMPETE — Non-Compete
   Description: Restricts a party from engaging in competing business activities.
   Typical patterns: "shall not, directly or indirectly, engage in", "competing business", time + geographic scope.
   Risk signals:
   Duration > 12 months
   Broad/global geographic scope
   Vague definition of "competing"
   Applies post-termination without compensation
   Example: "For a period of two (2) years following termination, Contractor shall not, directly or indirectly, provide services similar to those provided hereunder to any client within North America."
3. NON_SOLICIT — Non-Solicitation
   Description: Prevents soliciting clients, employees, or contractors of the other party.
   Typical patterns: "shall not solicit", "induce to leave", "hire away".
   Risk signals:
   Covers all clients (not just those worked with)
   Long duration (>12 months)
   Includes passive recruiting (e.g. job ads)
   Example: "During the term and for 18 months thereafter, Contractor shall not solicit any employee or client of Company."
4. CONFIDENTIALITY — Confidentiality / NDA
   Description: Obligates parties to protect non-public information.
   Typical patterns: "confidential information", "shall not disclose", "trade secrets".
   Risk signals:
   Indefinite duration
   One-sided (only contractor bound)
   Overly broad definition (everything is "confidential")
   No carve-outs for public information
   Example: "Recipient agrees to hold all Confidential Information in strict confidence in perpetuity and shall not disclose it to any third party."
5. LIABILITY_LIMIT — Limitation of Liability
   Description: Caps or excludes financial liability of one or both parties.
   Typical patterns: "in no event shall", "aggregate liability shall not exceed", "consequential damages".
   Risk signals:
   Asymmetric (only protects one side)
   Cap below contract value
   Excludes gross negligence or willful misconduct
   Example: "In no event shall Company's total liability exceed one hundred dollars ($100), regardless of the cause of action."
6. INDEMNIFICATION — Indemnification
   Description: One party agrees to cover losses, damages, or legal costs of the other.
   Typical patterns: "indemnify, defend, and hold harmless", "from and against any claims".
   Risk signals:
   Unlimited / uncapped
   Covers third-party AND first-party claims
   One-sided
   Includes attorney's fees with no cap
   Example: "Contractor shall indemnify, defend, and hold harmless Client from any and all claims, damages, and expenses, including attorneys' fees, arising from this Agreement."
7. TERMINATION — Termination Rights
   Description: Conditions under which parties can end the contract.
   Typical patterns: "may terminate", "for convenience", "upon notice", "for cause".
   Risk signals:
   Asymmetric termination rights
   No termination for convenience for contractor
   Long notice period required from one side only
   Forfeiture of fees on termination
   Example: "Client may terminate this Agreement at any time for any reason. Contractor may terminate only for material breach with 60 days written notice."
8. AUTO_RENEWAL — Auto-Renewal
   Description: Automatic extension of contract term unless cancelled.
   Typical patterns: "shall automatically renew", "unless either party provides notice".
   Risk signals:
   Short cancellation window
   Long renewal period
   Price increases on renewal
   Example: "This Agreement shall automatically renew for successive one-year terms unless terminated in writing at least 90 days prior to the renewal date."
9. PAYMENT_TERMS — Payment Terms
   Description: Defines amounts, schedule, and conditions for payment.
   Typical patterns: "Net 30/60/90", "upon completion", "milestone".
   Risk signals:
   Net > 45 days
   Payment contingent on subjective approval
   No payment until full completion of long projects
   Right to withhold payment
   Example: "Payment shall be made Net 90 days from receipt of invoice, subject to Client's sole satisfaction with the deliverables."
10. LATE_FEES — Late Fees & Penalties
    Description: Financial consequences for late payment or missed deliverables.
    Typical patterns: "late fee", "interest at the rate of", "liquidated damages".
    Risk signals:
    Penalties only on contractor side
    Excessive interest rates
    Liquidated damages disproportionate to harm
    Example: "Contractor shall pay liquidated damages of $1,000 per day for any delay in delivery."
11. EXCLUSIVITY — Exclusivity
    Description: Requires one party to work only with the other in some scope.
    Typical patterns: "exclusive", "shall not provide similar services to".
    Risk signals:
    No minimum work commitment from client
    Broad industry scope
    Long duration
    Example: "Contractor agrees to provide design services exclusively to Client during the term and shall not work for any other party in the fashion industry."
12. ARBITRATION — Arbitration & Dispute Resolution
    Description: Requires disputes to be resolved outside of court.
    Typical patterns: "binding arbitration", "AAA rules", "waive right to jury trial", "class action waiver".
    Risk signals:
    Venue inconvenient/expensive
    Costs split equally regardless of outcome
    Class action waiver
    Confidential proceedings prevent precedent
    Example: "Any dispute shall be resolved by binding arbitration in Singapore under ICC rules. The parties waive any right to a jury trial or class action."
13. GOVERNING_LAW — Governing Law & Jurisdiction
    Description: Specifies which jurisdiction's laws govern the agreement.
    Typical patterns: "governed by the laws of", "exclusive jurisdiction".
    Risk signals:
    Foreign jurisdiction with high litigation cost
    Mismatch with party locations
    Example: "This Agreement shall be governed by the laws of the State of Delaware, with exclusive jurisdiction in Wilmington."
14. WARRANTY — Warranties & Disclaimers
    Description: Promises (or denials of promises) about quality, fitness, or performance.
    Typical patterns: "as is", "no warranty", "warrants that", "fit for purpose".
    Risk signals:
    Contractor warrants beyond reasonable scope
    "As is" with no recourse
    Warranties survive termination indefinitely
    Example: "Contractor warrants that all deliverables will be free from defects for a period of three (3) years and shall remedy any defects at Contractor's sole expense."
15. MODIFICATION — Unilateral Modification Rights
    Description: Allows one party to change contract terms without mutual consent.
    Typical patterns: "may modify at any time", "updated terms", "continued use constitutes acceptance".
    Risk signals:
    No notice requirement
    No opt-out
    Applies to material terms (price, scope)
    Example: "Client reserves the right to modify the scope of work and pricing at any time upon written notice. Continued performance constitutes acceptance."
16. Classification Prompt Specification
    The classifier runs per clause segment (output of Stage 5).

Prompt structure

SYSTEM: You are a contract clause classifier. You must:

- Quote the exact clause text as evidence
- Assign exactly one primary category from the taxonomy
- Optionally assign secondary categories (max 2)
- Provide a confidence score 0.0–1.0
- Never speculate beyond the clause text

INPUT:

- clause_text: <segment>
- taxonomy: <category IDs + descriptions>

OUTPUT (JSON):
{
"primary_category": "IP_ASSIGNMENT",
"secondary_categories": ["CONFIDENTIALITY"],
"confidence": 0.92,
"evidence_quote": "<verbatim text from clause>",
"matched_signals": ["irrevocable transfer", "includes future works"],
"ambiguous": false,
"notes": "<optional, only if ambiguous>"
}
Identification rules
Evidence-first: classification must be grounded in a verbatim quote.
Pattern + signal matching: match against typical_patterns and risk_signals per category.
Single primary, multi-secondary: clauses often span categories (e.g. NDA + IP).
Low-confidence escalation: if confidence < 0.6, mark ambiguous: true and pass to a review queue.
Unknown clauses: if no category fits with confidence ≥ 0.5, classify as OTHER and skip risk scoring. 4. Edge Cases & Ambiguous Clauses
Edge Case Description Handling
Mixed clauses A single paragraph contains IP assignment + confidentiality + non-compete. Use secondary_categories; consider re-segmentation upstream.
Defined terms only Clause references "Confidential Information" defined elsewhere. Resolve definitions before classification, or mark as definitional.
Boilerplate misclassification Severability, notices, headings — non-substantive. Add BOILERPLATE non-risk category; skip risk scoring.
Implicit clauses Exclusivity implied by "full-time commitment" without the word "exclusive". Allow soft pattern matching but lower confidence.
Cross-references "Subject to Section 12.4" — risk depends on referenced section. Flag requires_context: true and resolve at summary stage.
Negated clauses "Contractor shall NOT indemnify..." — opposite of pattern. Detect negation; invert risk or reclassify.
Jurisdiction-dependent Non-compete enforceability varies (e.g. California). Do not assess enforceability; only flag presence + scope.
Conditional clauses "If Contractor breaches, then..." — triggers vs obligations. Classify the obligation, note the trigger in notes.
Multi-language contracts Mixed-language wording. Route to translation pre-step before classification.
Schedules / exhibits Critical terms in attached schedules. Treat as separate documents in the same pipeline run. 5. Implementation Notes
Store taxonomy as a versioned JSON file (/ai/taxonomy/clauses.v1.json) so prompts and risk model stay in sync.
Each category should map to a risk scoring module (Stage 7) that uses the risk_signals as features.
Always append the standard disclaimer to user-facing output:
"AI-generated contract insights for educational purposes only. Not legal advice."

## Key Takeaways

- Defined 15 contract clause categories
- Identified risk signals for each clause type
- Designed classification prompt structure
- Defined edge cases and ambiguity handling
- Introduced taxonomy versioning

## Follow-ups

- Design risk scoring system
- Define classification prompts
- Define clause schema
