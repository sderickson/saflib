import { afterEach, describe, expect, it, vi } from "vitest";
import { baseAuditArchiveStore } from "./internal/seal.ts";

describe("baseAuditArchiveStore", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is the S3 bucket when AUDIT_ARCHIVE_S3_BUCKET is set", () => {
    vi.stubEnv("DEPLOYMENT_NAME", "production");
    vi.stubEnv("AUDIT_ARCHIVE_S3_BUCKET", "acme-audit");
    // (Tests get the S3 store's in-memory stand-in.)
    expect(baseAuditArchiveStore()).toBeDefined();
  });

  it("is a folder in development, and none elsewhere without a bucket", () => {
    vi.stubEnv("AUDIT_ARCHIVE_S3_BUCKET", "");
    vi.stubEnv("AUDIT_ARCHIVE_BUCKET", "");
    vi.stubEnv("DEPLOYMENT_NAME", "development");
    expect(baseAuditArchiveStore()).toBeDefined();
    vi.stubEnv("DEPLOYMENT_NAME", "production");
    expect(baseAuditArchiveStore()).toBeUndefined();
  });
});
