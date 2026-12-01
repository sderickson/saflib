import { Router } from "express";
import type { AuditSealResult } from "@saflib/audit-db/seal-types";
import { auditHttpStorage, type AuditHttpContext } from "../context.ts";
import { createAuditMaintenanceGroupRouter } from "../handlers/maintenance/index.ts";

/** Options for {@link createAuditMaintenanceRouter}: where the audit DB is, and how the background job seals it. */
export type CreateAuditMaintenanceRouterOptions = Pick<AuditHttpContext, "getAuditDbKey"> & {
  sealAuditLogMaintenance: () => Promise<AuditSealResult>;
};

/** Background audit seal and rotation watchdog routes under `/maintenance/*`. */
export function createAuditMaintenanceRouter(options: CreateAuditMaintenanceRouterOptions): Router {
  const router = Router();
  router.use(["/maintenance/seal-audit-log", "/maintenance/check-audit-log-rotation"], (_req, _res, next) => {
    auditHttpStorage.run(options, () => next());
  });
  router.use(createAuditMaintenanceGroupRouter());
  return router;
}
