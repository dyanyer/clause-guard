import type { ClauseSegment } from "@ai/pipeline/types";

export function segmentClauses(contractText: string): ClauseSegment[] {
  const normalized = contractText.replace(/\r\n/g, "\n").trim();

  if (!normalized) {
    return [];
  }

  const blocks = normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    const headingMatch = block.match(/^((?:\d+\.|[A-Z][A-Za-z ]{2,}:).*)\n/);
    const heading = headingMatch?.[1]?.replace(/:$/, "").trim();

    return {
      clauseId: `c_${String(index + 1).padStart(4, "0")}`,
      heading,
      text: block
    };
  });
}
