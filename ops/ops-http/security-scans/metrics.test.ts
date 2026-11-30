import { describe, expect, it } from "vitest";
import client from "@prometheus-io/client";
import { opsDb, recordSecurityScan } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { registerSecurityScanMetrics } from "./metrics.ts";

describe("security scan metrics", () => {
  it("exports each scan's latest failure and staleness", async () => {
    const dbKey = opsDb.connect();
    const summary = { critical: 0, high: 1, medium: 0, low: 0, info: 0 };
    const row = { findings: [], summary, received_at: new Date(), reported_by: "tok", commit: null, image: null, image_digest: null, report_url: null };
    await throwError(recordSecurityScan(dbKey, { ...row, kind: "trivy", target: "app", status: "fail", ran_at: new Date() }));
    await throwError(
      recordSecurityScan(dbKey, { ...row, kind: "canary", target: "prod", status: "pass", ran_at: new Date(Date.now() - 3 * 86_400_000) }),
    );
    registerSecurityScanMetrics(dbKey);
    const text = await client.register.metrics();
    expect(text).toContain('saf_security_scan_failed{kind="trivy",target="app"} 1');
    expect(text).toContain('saf_security_scan_failed{kind="canary",target="prod"} 0');
    expect(text).toContain('saf_security_scan_stale{kind="trivy",target="app"} 0');
    expect(text).toContain('saf_security_scan_stale{kind="canary",target="prod"} 1');
  });
});
