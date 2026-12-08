import { auditDb } from "@saflib/audit-db/instances";
import { createAuditRecorder } from "@saflib/audit-http/lib/audit-recorder";
import { createAuditLogsRouter, createAuditMaintenanceRouter } from "@saflib/audit-http/router";
import { resolveAuditDbKey, sealBaseAuditLog, type BaseAuditSealOptions } from "./internal/seal.ts";
import { createOnDiskDbKeyAccessor, type DbKey } from "@saflib/drizzle";
import {
  baseServiceStorage,
  type BaseServiceContext,
} from "@saflib/base-service-common/context";
import { opsMachineActor } from "@saflib/ops-http";
import { baseAuditMap } from "./audit-map.ts";

const auditDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "audit-db",
  connect: auditDb.connect,
});

/** Opaque key for `@saflib/audit-db` (separate from the main app DB). */
export const getBaseAuditDbKey = auditDbAccessor.getDbKey;

function resolveAuditDbKeyFromContext(): DbKey | undefined {
  return baseServiceStorage.getStore()?.auditDbKey;
}

export const baseAuditRecorder = createAuditRecorder({
  getAuditDbKey: resolveAuditDbKeyFromContext,
  auditMap: baseAuditMap,
  // Ops API calls carry an ops token, not a session.
  resolveMachineActor: opsMachineActor,
});

export function baseAuditRecorderMiddleware() {
  return baseAuditRecorder.middleware();
}

/** The admin audit log API (`/audit-logs/*`), with on-demand sealing. */
export function createBaseAuditRouter(options: BaseAuditSealOptions = {}) {
  return createAuditLogsRouter({
    getAuditDbKey: resolveAuditDbKey,
    // The admin Audit log page's Seal now button.
    sealAuditLog: (by) => sealBaseAuditLog({ kind: "admin", ...by }, options),
  });
}

/**
 * The background seal (`sealAuditLogMaintenance`, enqueued daily by the
 * `auditSeal` cron job) and the rotation watchdog, under `/maintenance/*`.
 */
export function createBaseAuditMaintenanceRouter(options: BaseAuditSealOptions = {}) {
  return createAuditMaintenanceRouter({
    getAuditDbKey: resolveAuditDbKey,
    sealAuditLogMaintenance: () => sealBaseAuditLog({ kind: "cron" }, options),
  });
}

export function connectBaseAuditDb(
  context: BaseServiceContext,
): BaseServiceContext {
  return {
    ...context,
    auditDbKey: getBaseAuditDbKey(),
  };
}

export { baseAuditMap } from "./audit-map.ts";
