import { analysisResultSchema, clauseFindingResultSchema } from "@ai/pipeline/schemas";

export function validateClauseFindingResult(input: unknown) {
  return clauseFindingResultSchema.parse(input);
}

export function validateAnalysisResult(input: unknown) {
  return analysisResultSchema.parse(input);
}
