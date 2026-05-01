import { describe, expect, it } from "vitest";
import { contractIdParamsSchema, contractUploadRequestSchema, listContractsQuerySchema } from "@/lib/api/contracts-validation";

describe("contract API validation", () => {
  it("accepts the current text-paste upload payload", () => {
    const payload = contractUploadRequestSchema.parse({
      title: "Client Services Agreement",
      originalFileName: "services.txt",
      contentType: "text/plain",
      plainText: "Payment is due within 30 days."
    });

    expect(payload.title).toBe("Client Services Agreement");
  });

  it("rejects upload payloads without contract text until multipart upload is implemented", () => {
    expect(() =>
      contractUploadRequestSchema.parse({
        title: "Missing File"
      })
    ).toThrow(/plainText is required/);
  });

  it("rejects unsupported content types", () => {
    expect(() =>
      contractUploadRequestSchema.parse({
        title: "Executable",
        contentType: "application/x-msdownload",
        plainText: "not a contract"
      })
    ).toThrow();
  });

  it("rejects PDF/DOCX/image content types until multipart upload is implemented", () => {
    expect(() =>
      contractUploadRequestSchema.parse({
        title: "PDF Contract",
        contentType: "application/pdf",
        plainText: "Pretend PDF text"
      })
    ).toThrow();
  });

  it("validates route ids and pagination", () => {
    expect(contractIdParamsSchema.parse({ id: "clv1234560000abc123456789" }).id).toBe("clv1234560000abc123456789");
    expect(listContractsQuerySchema.parse({ limit: "10" }).limit).toBe(10);
  });
});
