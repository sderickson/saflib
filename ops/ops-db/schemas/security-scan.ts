import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import type { SecurityScanFinding } from "@saflib/ops-objects/schemas/SecurityScanFinding";
import type { SecurityScanSummary } from "@saflib/ops-objects/schemas/SecurityScanSummary";

/** The scanners that report in: one `kind` per tool. */
export const opsSecurityScanKinds = ["zap", "testssl", "nmap", "trivy", "canary"] as const;
/** One of `opsSecurityScanKinds`: the tool that ran the scan. */
export type OpsSecurityScanKind = (typeof opsSecurityScanKinds)[number];

/** A scan's verdict, decided by the reporter from the tool's findings. */
export const opsSecurityScanStatuses = ["pass", "warn", "fail"] as const;
/** One of `opsSecurityScanStatuses`: pass, warn or fail. */
export type OpsSecurityScanStatus = (typeof opsSecurityScanStatuses)[number];

/**
 * One report of one security scan of one target (a host, an image, a VM),
 * posted by a runner through `POST /ops/security-scans`. The latest report
 * per kind and target is the current state; older ones are history.
 */
export interface OpsSecurityScanEntity {
  id: string;
  kind: OpsSecurityScanKind;
  /** What was scanned: a host, an image or a VM. */
  target: string;
  status: OpsSecurityScanStatus;
  /** The findings, capped by the reporter; `summary` counts them all. */
  findings: SecurityScanFinding[];
  summary: SecurityScanSummary;
  /** When the scan ran, per the runner. Staleness is judged from this. */
  ran_at: Date;
  /** When the report arrived. */
  received_at: Date;
  /** The ops token that posted it. */
  reported_by: string;
  /** The commit the scanned build came from, when known. */
  commit: string | null;
  /**
   * For image scans, the image as scanned, with its tag. `target` is the
   * image without it, so a version bump reports into the same scan.
   */
  image: string | null;
  /** The scanned image's digest, for image scans. */
  image_digest: string | null;
  /** A link to the tool's full report, if the runner keeps one. */
  report_url: string | null;
}

export const opsSecurityScanTable = sqliteTable(
  "ops_security_scan",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    kind: text("kind", { enum: opsSecurityScanKinds }).notNull(),
    target: text("target").notNull(),
    status: text("status", { enum: opsSecurityScanStatuses }).notNull(),
    findings: text("findings", { mode: "json" }).$type<SecurityScanFinding[]>().notNull(),
    summary: text("summary", { mode: "json" }).$type<SecurityScanSummary>().notNull(),
    ran_at: integer("ran_at", { mode: "timestamp" }).notNull(),
    received_at: integer("received_at", { mode: "timestamp" }).notNull(),
    reported_by: text("reported_by").notNull(),
    commit: text("commit"),
    image: text("image"),
    image_digest: text("image_digest"),
    report_url: text("report_url"),
  },
  (t) => [index("ops_security_scan_kind_target_ran_idx").on(t.kind, t.target, t.ran_at)],
);

export type OpsSecurityScanEntityTest = Expect<
  Equal<OpsSecurityScanEntity, typeof opsSecurityScanTable.$inferSelect>
>;
