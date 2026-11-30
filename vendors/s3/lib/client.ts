import { S3Client, type S3ClientConfig } from "@aws-sdk/client-s3";
import { typedEnv } from "../env.ts";

let client: S3Client | undefined;
let configured: S3ClientConfig | undefined;

/**
 * The client config the environment describes: `S3_ENDPOINT`, `S3_REGION`,
 * `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY`. Without keys, the AWS SDK's
 * default credential chain applies.
 */
export function s3ClientConfigFromEnv(): S3ClientConfig {
  const endpoint = typedEnv.S3_ENDPOINT?.trim() || undefined;
  const accessKeyId = typedEnv.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = typedEnv.S3_SECRET_ACCESS_KEY?.trim();
  return {
    endpoint,
    region: typedEnv.S3_REGION?.trim() || "us-east-1",
    ...(accessKeyId && secretAccessKey
      ? { credentials: { accessKeyId, secretAccessKey } }
      : {}),
  };
}

/**
 * Configure the shared client (e.g. keys from a secret store). Clears any
 * existing client so the next {@link getS3Client} uses the new config. When
 * never called, the client is built from {@link s3ClientConfigFromEnv}.
 */
export function configureS3Client(config: S3ClientConfig): void {
  configured = config;
  client = undefined;
}

/** The shared client, from {@link configureS3Client} or the environment. */
export function getS3Client(): S3Client {
  if (!client) {
    client = new S3Client(configured ?? s3ClientConfigFromEnv());
  }
  return client;
}
