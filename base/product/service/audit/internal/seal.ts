import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AuditSealTrigger } from "@saflib/audit-db/seal-audit-db";
import type { DbKey } from "@saflib/drizzle";
import {
  AuditSealConfigError,
  createObjectStoreShipSealedArchive,
  sealAndShipAuditDb,
  type AuditSealResult,
} from "@saflib/audit-rotator";
import { typedEnv as auditRotatorEnv } from "@saflib/audit-rotator/env";
import type { EmailService } from "@saflib/email-service";
import { createObjectStore, type ObjectStore } from "@saflib/object-store";
import { createGcsObjectStore } from "@saflib/vendors-gcs";
import { createS3ObjectStore } from "@saflib/vendors-s3/lib/createS3ObjectStore";
import { baseServiceStorage } from "@saflib/base-service-common/context";
import { getBaseAuditDbKey } from "../audit.ts";

/** The request context's audit DB, or the package's own. */
export function resolveAuditDbKey(): DbKey {
  return baseServiceStorage.getStore()?.auditDbKey ?? getBaseAuditDbKey();
}

/** This package's data volume: seal staging, sealed copies kept a while, the last digest. */
const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");

/**
 * Where sealed audit archives go: the GCS bucket in `AUDIT_ARCHIVE_BUCKET`, or
 * the S3 bucket (e.g. a DigitalOcean Space) in `AUDIT_ARCHIVE_S3_BUCKET`, each
 * a private bucket of its own; in development, a folder on this package's
 * data volume. Elsewhere without a bucket: none, so sealing fails and the
 * audit-rotation health check says so.
 */
export function baseAuditArchiveStore(): ObjectStore | undefined {
  const gcsBucket = auditRotatorEnv.AUDIT_ARCHIVE_BUCKET?.trim();
  if (gcsBucket) return createGcsObjectStore({ bucketName: gcsBucket });
  const s3Bucket = auditRotatorEnv.AUDIT_ARCHIVE_S3_BUCKET?.trim();
  if (s3Bucket) return createS3ObjectStore({ bucketName: s3Bucket });
  if (process.env.DEPLOYMENT_NAME === "development") {
    return createObjectStore({ type: "disk", rootPath: path.join(dataDir, "archive") });
  }
  return undefined;
}

/** Options for sealing: the digest email, sent when `AUDIT_DIGEST_RECIPIENT` is set. */
export interface BaseAuditSealOptions {
  digestEmail?: { emailService: EmailService; from: string };
}

const noEmailService: EmailService = {
  sendEmail: async () => {
    throw new Error("Audit digest email isn't configured: pass digestEmail");
  },
} as unknown as EmailService;

/**
 * Seals the active audit database: verifies the chain, uploads the sealed
 * copy to {@link baseAuditArchiveStore}, emails the digest, and starts a new
 * database chained from it.
 */
export function sealBaseAuditLog(trigger: AuditSealTrigger, options: BaseAuditSealOptions = {}): Promise<AuditSealResult> {
  const store = baseAuditArchiveStore();
  const dataRoot = path.join(dataDir, "seal");
  const recipient = auditRotatorEnv.AUDIT_DIGEST_RECIPIENT?.trim();
  return sealAndShipAuditDb({
    auditDbKey: resolveAuditDbKey(),
    dataRoot,
    trigger,
    localRetentionDays: Number(auditRotatorEnv.AUDIT_LOCAL_RETENTION_DAYS ?? "7"),
    assertSealConfigured: () => {
      if (!store) throw new AuditSealConfigError("No audit archive bucket: set AUDIT_ARCHIVE_S3_BUCKET or AUDIT_ARCHIVE_BUCKET");
      if (recipient && !options.digestEmail) throw new AuditSealConfigError("AUDIT_DIGEST_RECIPIENT is set but no digest email was configured");
    },
    shipSealedArchive: (ctx) =>
      createObjectStoreShipSealedArchive({
        objectStore: store!,
        dataRoot,
        digest: {
          recipient: options.digestEmail ? recipient : undefined,
          from: options.digestEmail?.from ?? "",
          serviceName: "base",
          environment: process.env.DEPLOYMENT_NAME ?? "unknown",
          emailService: options.digestEmail?.emailService ?? noEmailService,
        },
      })(ctx),
  });
}
