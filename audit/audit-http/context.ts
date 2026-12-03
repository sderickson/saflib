import { AsyncLocalStorage } from "node:async_hooks";
import type { Request, Response } from "express";
import type { DbKey } from "@saflib/drizzle";
import type { AuditSealResult } from "@saflib/audit-db/seal-types";

/** What the audit handlers need, set per router by `createAuditLogsRouter` / `createAuditMaintenanceRouter`. */
export interface AuditHttpContext {
  getAuditDbKey: () => DbKey;
  /** Seals the active audit DB for a site admin; unset means `POST /audit-logs/seal` 404s. */
  sealAuditLog?: (triggeredBy: { userId: string; requestId: string }) => Promise<AuditSealResult>;
  appendFailClosedHttpAuditIfRequired?: (
    req: Request,
    res: Response,
    meta: { responseStatusCode: number },
  ) => Promise<void>;
  /** Seals the active audit DB from the background job; set by the maintenance router. */
  sealAuditLogMaintenance?: () => Promise<AuditSealResult>;
}

export const auditHttpStorage = new AsyncLocalStorage<AuditHttpContext>();
