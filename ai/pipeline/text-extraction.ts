import type { ExtractedContractText, TextExtractionInput } from "@ai/pipeline/types";

export interface TextExtractor {
  extract(input: TextExtractionInput): Promise<ExtractedContractText>;
}

export class PlainTextExtractor implements TextExtractor {
  async extract(input: TextExtractionInput): Promise<ExtractedContractText> {
    if (input.contentType !== "text/plain") {
      throw new Error("PlainTextExtractor only supports text/plain");
    }

    return {
      text: input.bytes.toString("utf8"),
      source: "plain_text",
      warnings: []
    };
  }
}

export class TodoDocumentExtractor implements TextExtractor {
  async extract(): Promise<ExtractedContractText> {
    throw new Error("TODO: add PDF, DOCX, and OCR extraction providers without logging raw contract text");
  }
}
