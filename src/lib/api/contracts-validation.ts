import { z } from "zod";

export const contractUploadRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    originalFileName: z.string().trim().min(1).max(255).optional(),
    contentType: z.literal("text/plain").default("text/plain"),
    plainText: z.string().min(1).max(1_000_000).optional()
  })
  .refine((value) => Boolean(value.plainText), {
    message: "plainText is required until multipart file upload is implemented",
    path: ["plainText"]
  });

export const contractIdParamsSchema = z.object({
  id: z.string().cuid()
});

export const listContractsQuerySchema = z.object({
  cursor: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20)
});

export type ContractUploadRequest = z.infer<typeof contractUploadRequestSchema>;
export type ContractIdParams = z.infer<typeof contractIdParamsSchema>;
