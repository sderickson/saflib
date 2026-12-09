import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import type { BackupStats } from "@saflib/ops-objects/schemas/BackupStats";

/** Every scope an ops token can hold. */
/**
 * `ops:read`: every GET. `ops:triage`: issue status changes and alert acks.
 * `ops:alerts-ingest`: only posting alerts (Alertmanager's webhook token).
 * `ops:exchange`: trade this token for a short-lived one (never granted to
 * the exchanged token itself).
 * `ops:query`: read-only SQL over the logs DB (broader than the curated
 * endpoints, so not part of `ops:read`).
 * `ops:report`: only posting security scan reports (a scan runner's token).
 * `ops:logs-ingest`: only posting platform log lines (the log shipper's token).
 * `ops:support`: drafting replies to support tickets and posting staff notes
 * on them (an agent answering support; people send the replies).
 */
export const opsTokenScopes = [
  "ops:read",
  "ops:triage",
  "ops:alerts-ingest",
  "ops:exchange",
  "ops:query",
  "ops:report",
  "ops:logs-ingest",
  "ops:support",
] as const;

export type OpsTokenScope = (typeof opsTokenScopes)[number];

/**
 * A machine credential for the ops API. Only the SHA-256 of the token is
 * stored; the plaintext is shown once, at creation.
 */
export interface OpsToken {
  /** Opaque id, safe to log and to show in admin UIs. */
  id: string;
  /** Human label, e.g. "maintenance agent (GitHub Actions)". */
  name: string;
  /** First characters of the secret after `safops_`, for recognizing a token. */
  token_prefix: string;
  /** Hex SHA-256 of the full token string. */
  token_hash: string;
  scopes: OpsTokenScope[];
  /** Kratos identity id of the admin who created it. */
  created_by: string | null;
  created_at: Date;
  expires_at: Date | null;
  /** Updated at most once per minute per token. */
  last_used_at: Date | null;
  revoked_at: Date | null;
  /**
   * Id of the token this one was exchanged for (`POST /ops/tokens/exchange`);
   * null for tokens an admin created. Revoking that token revokes this one.
   */
  exchanged_from: string | null;
}

export const opsTokens = sqliteTable("ops_token", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  token_prefix: text("token_prefix").notNull(),
  token_hash: text("token_hash").notNull().unique(),
  scopes: text("scopes", { mode: "json" }).$type<OpsTokenScope[]>().notNull(),
  created_by: text("created_by"),
  created_at: integer("created_at", { mode: "timestamp" }).notNull(),
  expires_at: integer("expires_at", { mode: "timestamp" }),
  last_used_at: integer("last_used_at", { mode: "timestamp" }),
  revoked_at: integer("revoked_at", { mode: "timestamp" }),
  exchanged_from: text("exchanged_from"),
});

export type OpsTokenTest1 = Expect<Equal<OpsToken, typeof opsTokens.$inferSelect>>;

/**
 * One process start. Rows whose build or release differs from the previous
 * start for the same service are deploys (`new_build`); the rest are restarts.
 */
export interface OpsBoot {
  id: string;
  service_name: string;
  started_at: Date;
  /** Blue-green color (`SAF_COLOR`), when set. */
  color: string | null;
  /** From the image's `/etc/saf/build.json`; null outside built images. */
  build_ref: string | null;
  image: string | null;
  input_hash: string | null;
  commit_root: string | null;
  commit_saflib: string | null;
  dirty: boolean | null;
  built_at: Date | null;
  node_version: string;
  /**
   * From the deploy's mounted release stamp (`/etc/saf/release/release.json`);
   * null when none is mounted. Changes on config-only deploys too.
   */
  released_at: Date | null;
  release_commit_root: string | null;
  release_commit_saflib: string | null;
  release_assets_hash: string | null;
  /** True when the build or the release differs from the previous start. */
  new_build: boolean;
}

export const opsBoots = sqliteTable("ops_boot", {
  id: text("id").primaryKey(),
  service_name: text("service_name").notNull(),
  // Millisecond resolution: restarts can land within the same second.
  started_at: integer("started_at", { mode: "timestamp_ms" }).notNull(),
  color: text("color"),
  build_ref: text("build_ref"),
  image: text("image"),
  input_hash: text("input_hash"),
  commit_root: text("commit_root"),
  commit_saflib: text("commit_saflib"),
  dirty: integer("dirty", { mode: "boolean" }),
  built_at: integer("built_at", { mode: "timestamp" }),
  node_version: text("node_version").notNull(),
  released_at: integer("released_at", { mode: "timestamp_ms" }),
  release_commit_root: text("release_commit_root"),
  release_commit_saflib: text("release_commit_saflib"),
  release_assets_hash: text("release_assets_hash"),
  new_build: integer("new_build", { mode: "boolean" }).notNull(),
});

export type OpsBootTest1 = Expect<Equal<OpsBoot, typeof opsBoots.$inferSelect>>;

/**
 * HMAC keys for signed graph links (`/ops/metrics/graph.*`). The newest
 * active key signs; any active key verifies. Created on first use, so there
 * is no secret to deploy. Revoking a key breaks every link it signed.
 */
export interface OpsGraphKey {
  id: string;
  /** 32 random bytes, base64url. */
  secret: string;
  created_at: Date;
  revoked_at: Date | null;
}

export const opsGraphKeys = sqliteTable("ops_graph_key", {
  id: text("id").primaryKey(),
  secret: text("secret").notNull(),
  created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  revoked_at: integer("revoked_at", { mode: "timestamp_ms" }),
});

export type OpsGraphKeyTest1 = Expect<Equal<OpsGraphKey, typeof opsGraphKeys.$inferSelect>>;

/**
 * An alert received from Alertmanager, one row per alert fingerprint (its
 * label set). Re-firing after a resolve updates the row and clears the ack.
 */
export interface OpsAlert {
  id: string;
  fingerprint: string;
  alertname: string;
  severity: string | null;
  status: "firing" | "resolved";
  /** JSON object of the alert's labels (set by alert rules). */
  labels: string;
  /** JSON object of annotations; may embed label values. */
  annotations: string;
  starts_at: Date;
  ends_at: Date | null;
  first_received_at: Date;
  last_received_at: Date;
  acked_at: Date | null;
  acked_by: string | null;
  /**
   * Who resolved it by hand (`POST /ops/alerts/{id}/resolve`), e.g. for an
   * alert from a host that's gone and will never send "resolved". Null when
   * Alertmanager resolved it, or while firing.
   */
  resolved_by: string | null;
}

export const opsAlerts = sqliteTable("ops_alert", {
  id: text("id").primaryKey(),
  fingerprint: text("fingerprint").notNull().unique(),
  alertname: text("alertname").notNull(),
  severity: text("severity"),
  status: text("status", { enum: ["firing", "resolved"] }).notNull(),
  labels: text("labels").notNull(),
  annotations: text("annotations").notNull(),
  starts_at: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
  ends_at: integer("ends_at", { mode: "timestamp_ms" }),
  first_received_at: integer("first_received_at", { mode: "timestamp_ms" }).notNull(),
  last_received_at: integer("last_received_at", { mode: "timestamp_ms" }).notNull(),
  acked_at: integer("acked_at", { mode: "timestamp_ms" }),
  acked_by: text("acked_by"),
  resolved_by: text("resolved_by"),
});

export type OpsAlertTest1 = Expect<Equal<OpsAlert, typeof opsAlerts.$inferSelect>>;

/**
 * Rate-limit and batching state for one notification channel (e.g.
 * "email"). Events after `cursor` haven't been sent; the cursor only moves
 * when a notification goes out, so rate-limited events roll into the next.
 */
export interface OpsNotifierState {
  channel: string;
  cursor: Date;
  last_sent_at: Date | null;
  /** UTC date (YYYY-MM-DD) that `sent_today` counts. */
  day: string;
  sent_today: number;
}

export const opsNotifierState = sqliteTable("ops_notifier_state", {
  channel: text("channel").primaryKey(),
  cursor: integer("cursor", { mode: "timestamp_ms" }).notNull(),
  last_sent_at: integer("last_sent_at", { mode: "timestamp_ms" }),
  day: text("day").notNull(),
  sent_today: integer("sent_today").notNull(),
});

export type OpsNotifierStateTest1 = Expect<Equal<OpsNotifierState, typeof opsNotifierState.$inferSelect>>;

/**
 * One dependency check (OSV advisories, npm latest versions) of the deployed
 * lockfile. `report` is the JSON report; the newest row is current.
 */
export interface OpsDependencyCheck {
  id: string;
  checked_at: Date;
  lockfile_hash: string;
  report: string;
}

export const opsDependencyChecks = sqliteTable("ops_dependency_check", {
  id: text("id").primaryKey(),
  checked_at: integer("checked_at", { mode: "timestamp_ms" }).notNull(),
  lockfile_hash: text("lockfile_hash").notNull(),
  report: text("report").notNull(),
});

export type OpsDependencyCheckTest1 = Expect<Equal<OpsDependencyCheck, typeof opsDependencyChecks.$inferSelect>>;

export const opsBackupTags = ["daily", "deploy", "pre-migration", "manual"] as const;
export type OpsBackupTag = (typeof opsBackupTags)[number];
export const opsBackupStatuses = ["running", "ok", "suspicious", "failed"] as const;
export type OpsBackupStatus = (typeof opsBackupStatuses)[number];

/**
 * One backup of one database: made (VACUUM INTO), checked, compressed and
 * uploaded to the backups store. `claim_key` makes each scheduled backup
 * happen once even with two processes (blue/green) running.
 */
export interface OpsBackup {
  id: string;
  database: string;
  tag: OpsBackupTag;
  claim_key: string;
  started_at: Date;
  finished_at: Date | null;
  status: OpsBackupStatus;
  /** Compressed size, as stored. */
  size_bytes: number | null;
  raw_bytes: number | null;
  /** sha256 of the stored (compressed) object. */
  sha256: string | null;
  object_key: string | null;
  /** The database's latest migration at backup time. */
  migration: string | null;
  /** Per-table row counts and created/updated ranges. */
  stats: BackupStats | null;
  /** Why the backup is suspicious (or which checks failed). */
  problems: string[] | null;
  error: string | null;
  /** Last read-back: the stored object downloaded and its hash compared. */
  verified_at: Date | null;
  verified_ok: boolean | null;
  /** Removed by retention. */
  deleted_at: Date | null;
  /** The live database file it was taken from (where a restore puts it back). */
  source_path: string | null;
  /**
   * When someone said a failed or suspicious backup is expected. An
   * acknowledged suspicious backup counts as passed; an acknowledged failure
   * stops counting as a problem. Null until acknowledged.
   */
  acked_at: Date | null;
  /** Who acknowledged it: `user:<id>` or `ops_token:<id>`. */
  acked_by: string | null;
  /** Why it's expected, if they said. */
  ack_note: string | null;
}

export const opsBackups = sqliteTable(
  "ops_backup",
  {
    id: text("id").primaryKey(),
    database: text("database").notNull(),
    tag: text("tag", { enum: opsBackupTags }).notNull(),
    claim_key: text("claim_key").notNull().unique(),
    started_at: integer("started_at", { mode: "timestamp_ms" }).notNull(),
    finished_at: integer("finished_at", { mode: "timestamp_ms" }),
    status: text("status", { enum: opsBackupStatuses }).notNull(),
    size_bytes: integer("size_bytes"),
    raw_bytes: integer("raw_bytes"),
    sha256: text("sha256"),
    object_key: text("object_key"),
    migration: text("migration"),
    stats: text("stats", { mode: "json" }).$type<BackupStats>(),
    problems: text("problems", { mode: "json" }).$type<string[]>(),
    error: text("error"),
    verified_at: integer("verified_at", { mode: "timestamp_ms" }),
    verified_ok: integer("verified_ok", { mode: "boolean" }),
    deleted_at: integer("deleted_at", { mode: "timestamp_ms" }),
    source_path: text("source_path"),
    acked_at: integer("acked_at", { mode: "timestamp_ms" }),
    acked_by: text("acked_by"),
    ack_note: text("ack_note"),
  },
  (t) => [index("ops_backup_database_started_idx").on(t.database, t.started_at)],
);

export type OpsBackupTest1 = Expect<Equal<OpsBackup, typeof opsBackups.$inferSelect>>;

// BEGIN SORTED WORKFLOW AREA schema-exports FOR drizzle/update-schema
export * from "./schemas/security-scan-ack.ts";
export * from "./schemas/security-scan.ts";
// END WORKFLOW AREA
