export type ContractDraft = {
  title: string;
  plainText: string;
};

export type ContractFormErrors = Partial<Record<keyof ContractDraft, string>>;

export function validateContractDraft(draft: ContractDraft): ContractFormErrors {
  const errors: ContractFormErrors = {};

  if (!draft.title.trim()) {
    errors.title = "Add a contract title.";
  }

  if (!draft.plainText.trim()) {
    errors.plainText = "Paste plain-text contract content.";
  }

  if (draft.title.length > 160) {
    errors.title = "Keep the title under 160 characters.";
  }

  if (draft.plainText.length > 1_000_000) {
    errors.plainText = "Keep the contract text under 1 MB for this local demo.";
  }

  return errors;
}

export function hasContractFormErrors(errors: ContractFormErrors) {
  return Object.keys(errors).length > 0;
}
