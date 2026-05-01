import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ConfigurationError } from "@/lib/api/errors";
import { decryptContractBytes, encryptContractBytes } from "@/lib/storage/encryption";

export type StoredObject = {
  bucket: string;
  key: string;
  versionId?: string;
  sizeBytes: number;
};

export type PutContractTextInput = {
  userId: string;
  title: string;
  contentType: string;
  text: string;
};

export interface ContractObjectStorage {
  putEncryptedContractText(input: PutContractTextInput): Promise<StoredObject>;
  getDecryptedContractText(bucket: string, key: string): Promise<string>;
  deleteObject(bucket: string, key: string): Promise<void>;
}

export function createContractObjectStorage(): ContractObjectStorage {
  return new S3ContractObjectStorage();
}

class S3ContractObjectStorage implements ContractObjectStorage {
  private readonly bucket = requireEnv("S3_BUCKET");
  private readonly client = new S3Client({
    endpoint: requireEnv("S3_ENDPOINT"),
    region: process.env.S3_REGION ?? "us-east-1",
    forcePathStyle: true,
    credentials: {
      accessKeyId: requireEnv("S3_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("S3_SECRET_ACCESS_KEY")
    }
  });

  async putEncryptedContractText(input: PutContractTextInput): Promise<StoredObject> {
    const plaintext = Buffer.from(input.text, "utf8");
    const encryptedBody = encryptContractBytes(plaintext);
    const key = `users/${input.userId}/contracts/${randomUUID()}`;

    const result = await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: encryptedBody,
        ContentType: "application/octet-stream",
        Metadata: {
          encrypted: "true",
          originalContentType: input.contentType
        }
      })
    );

    return {
      bucket: this.bucket,
      key,
      versionId: result.VersionId,
      sizeBytes: plaintext.byteLength
    };
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key
      })
    );
  }

  async getDecryptedContractText(bucket: string, key: string): Promise<string> {
    const result = await this.client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key
      })
    );

    if (!result.Body) {
      throw new Error("Stored contract object has no body");
    }

    const encryptedBytes = await streamToBuffer(result.Body);
    return decryptContractBytes(encryptedBytes).toString("utf8");
  }
}

async function streamToBuffer(body: unknown) {
  const maybeTransformable = body as {
    transformToByteArray?: () => Promise<Uint8Array>;
  };

  if (maybeTransformable.transformToByteArray) {
    return Buffer.from(await maybeTransformable.transformToByteArray());
  }

  const chunks: Buffer[] = [];
  const iterable = body as AsyncIterable<Uint8Array>;

  for await (const chunk of iterable) {
    chunks.push(Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new ConfigurationError(`${name} is required`);
  }

  return value;
}
