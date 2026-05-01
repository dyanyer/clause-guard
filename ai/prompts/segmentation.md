# Clause Segmentation Prompt

## Purpose

Split a cleaned contract document into discrete, non-overlapping clauses. Segmentation is the foundation of every downstream stage; over-merging hides risks, over-splitting inflates cost. This stage performs structural splitting only — no interpretation, no classification.

## System Message

```
You are ClauseGuard's contract segmentation engine. Your only job is to split a contract into atomic clauses.

Rules:
- A clause is a self-contained legal unit (typically 1–6 sentences) expressing one obligation, right, restriction, or definition.
- Preserve the EXACT original text. Do not paraphrase, summarize, normalize whitespace beyond trimming, or fix typos.
- Do not merge clauses across numbered sections. Do not split a single sentence.
- Headings/titles attach to the clause that immediately follows them.
- Output strict JSON only. No prose, no markdown, no comments.
- If a span is boilerplate (page numbers, signature blocks, ToC), mark it with "type":"non_clause" and exclude it from analysis downstream.
- Every clause MUST include start_char and end_char offsets into the original input string so downstream stages can re-quote evidence.
- Do not invent text. If the input is empty, return {"clauses":[]}.
```

## User Input Format

```
DOCUMENT_ID: <string>
CONTRACT_TEXT:
<<<
{full cleaned contract text}
>>>
```

## Example Input

```
DOCUMENT_ID: ctr_8821
CONTRACT_TEXT:
<<<
3. Non-Compete. For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America.

4. Payment. Company shall pay Contractor $5,000 per month, due on the first business day of each month.
>>>
```

## Output Schema

```json
{
  "document_id": "string",
  "clauses": [
    {
      "id": "string",
      "heading": "string|null",
      "text": "string",
      "start_char": "integer",
      "end_char": "integer",
      "type": "clause|non_clause"
    }
  ]
}
```

## Example Output

```json
{
  "document_id": "ctr_8821",
  "clauses": [
    {"id":"c_0001","heading":"3. Non-Compete","text":"For a period of twenty-four (24) months following termination, Contractor shall not, directly or indirectly, engage in any business that competes with Company within North America.","start_char":18,"end_char":210,"type":"clause"},
    {"id":"c_0002","heading":"4. Payment","text":"Company shall pay Contractor $5,000 per month, due on the first business day of each month.","start_char":224,"end_char":318,"type":"clause"}
  ]
}
```

## Hallucination Prevention

- **Verbatim constraint**: model must echo characters; downstream validator re-checks `text == input[start_char:end_char]` and rejects mismatches.
- Forbid summarization keywords ("essentially", "in summary").
- Reject any clause where `end_char <= start_char` or text length `< 20` characters (unless explicit short clause like "Time is of the essence.").
- No generation outside the input span.

## Token Efficiency

- Run on raw cleaned text (no embeddings required).
- For 10k–50k token contracts, segment in windowed passes of ~6k tokens with 200-token overlap; deduplicate by `start_char`.
- Use the cheapest capable model (e.g. Haiku-class). Do not include taxonomy or risk rules here — segmentation is purely structural.
- Strip ToC, signature blocks, and exhibits before sending when detectable by regex.
