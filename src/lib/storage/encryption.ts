import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { ConfigurationError } from "@/lib/api/errors";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;

export function getContractEncryptionKey() {
  const rawKey = process.env.CONTRACT_FILE_ENCRYPTION_KEY;

  if (!rawKey) {
    throw new ConfigurationError("CONTRACT_FILE_ENCRYPTION_KEY is required");
  }

  const key = Buffer.from(rawKey, "base64");

  if (key.byteLength !== 32) {
    throw new ConfigurationError("CONTRACT_FILE_ENCRYPTION_KEY must decode to 32 bytes");
  }

  return key;
}

export function encryptContractBytes(plaintext: Buffer, key = getContractEncryptionKey()) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, ciphertext]);
}

export function decryptContractBytes(encryptedPayload: Buffer, key = getContractEncryptionKey()) {
  const iv = encryptedPayload.subarray(0, IV_BYTES);
  const authTag = encryptedPayload.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const ciphertext = encryptedPayload.subarray(IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv(ALGORITHM, key, iv);

  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
