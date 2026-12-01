import type { RecordSecurityScanParams } from "../queries/ops-security-scans/record-security-scan.ts";

/** A passing trivy report with no findings; override what a test cares about. */
export function makeScanParams(overrides: Partial<RecordSecurityScanParams> = {}): RecordSecurityScanParams {
  return {
    kind: "trivy",
    target: "app",
    status: "pass",
    findings: [],
    summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
    ran_at: new Date("2026-11-27T03:00:00Z"),
    received_at: new Date("2026-11-27T03:05:00Z"),
    reported_by: "tok_1",
    commit: null,
    image: null,
    image_digest: null,
    report_url: null,
    ...overrides,
  };
}
