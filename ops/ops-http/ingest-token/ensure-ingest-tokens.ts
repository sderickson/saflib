import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DbKey } from "@saflib/drizzle";
import { getSafReporters } from "@saflib/node";
import {
  createToken,
  findActiveByHash,
  hashOpsToken,
  looksLikeOpsToken,
  type OpsTokenScope,
} from "@saflib/ops-db";

/**
 * The platform services that post to a product, and the one scope each
 * gets. Each has its own token, file (`<consumer>-token`) and, on the
 * platform, its own volume, so neither can use the other's.
 */
export const INGEST_CONSUMERS = {
  /** Alertmanager, posting to `/ops/alerts/webhook`. */
  alerts: { scope: "ops:alerts-ingest", label: "Alertmanager" },
  /** The log shipper (Vector), posting to `/ops/logs/ingest`. */
  logs: { scope: "ops:logs-ingest", label: "log shipper" },
} as const satisfies Record<string, { scope: OpsTokenScope; label: string }>;

export type IngestConsumer = keyof typeof INGEST_CONSUMERS;

async function ensureOne(dbKey: DbKey, dir: string, consumer: IngestConsumer): Promise<"kept" | "minted"> {
  const file = path.join(dir, `${consumer}-token`);
  const current = existsSync(file) ? readFileSync(file, "utf8").trim() : "";
  if (looksLikeOpsToken(current)) {
    const { result } = await findActiveByHash(dbKey, hashOpsToken(current));
    if (result) return "kept";
  }
  const { scope, label } = INGEST_CONSUMERS[consumer];
  const { result, error } = await createToken(dbKey, {
    name: `Platform ${label} (made by the app for its deploy)`,
    scopes: [scope],
    createdBy: null,
  });
  if (!result) throw error ?? new Error("createToken returned nothing");
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${result.token}\n`, { mode: 0o600 });
  renameSync(tmp, file);
  return "minted";
}

/**
 * Keeps one ops token per platform consumer ({@link INGEST_CONSUMERS}) in
 * `dir` (in the app's data volume; files mode 600): each reused while it's
 * active, replaced when it's missing, revoked or expired. `saf-deploy up`
 * copies them to the platform from the new color (see the deploy docs), so
 * nobody mints or places them by hand; revoking one on the Ops tokens page
 * and redeploying rotates it. Never throws: a failure is logged.
 */
export async function ensureIngestTokens(
  dbKey: DbKey,
  dir: string,
): Promise<Partial<Record<IngestConsumer, "kept" | "minted">>> {
  const out: Partial<Record<IngestConsumer, "kept" | "minted">> = {};
  try {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    for (const consumer of Object.keys(INGEST_CONSUMERS) as IngestConsumer[]) {
      out[consumer] = await ensureOne(dbKey, dir, consumer);
    }
  } catch (e) {
    try {
      getSafReporters().log.warn("ops: could not keep the platform ingest tokens", { error: String(e) });
    } catch {
      // No reporters outside a SAF context; nothing to do.
    }
  }
  return out;
}
