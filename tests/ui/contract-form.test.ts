import { describe, expect, it } from "vitest";
import { hasContractFormErrors, validateContractDraft } from "@/lib/client/contract-form";

describe("contract form validation", () => {
  it("requires a title and plain text", () => {
    const errors = validateContractDraft({ title: "", plainText: "" });

    expect(errors.title).toBeTruthy();
    expect(errors.plainText).toBeTruthy();
    expect(hasContractFormErrors(errors)).toBe(true);
  });

  it("accepts a valid plain-text draft", () => {
    const errors = validateContractDraft({ title: "Services Agreement", plainText: "Client will pay invoices net 30." });

    expect(errors).toEqual({});
    expect(hasContractFormErrors(errors)).toBe(false);
  });
});
