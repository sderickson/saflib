import { Router } from "express";
import type { AuditSealResult } from "@saflib/audit-db/seal-types";
import { auditHttpStorage, type AuditHttpContext } from "./context.ts";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";
import { createAuditMaintenanceGroupRouter } from "./handlers/maintenance/index.ts";

/** Options for {@link createAuditLogsRouter}: where the audit DB is, and how to seal it. */
export type CreateAuditLogsRouterOptions = Pick<
  AuditHttpContext,
  "getAuditDbKey" | "sealAuditLog" | "appendFailClosedHttpAuditIfRequired"
> & {
  /** The handler groups to mount; defaults to those in `routers.ts` (route tests mount one). */
  mounts?: GroupRouterMount[];
};

/** Site-admin audit log browse, and seal when `sealAuditLog` is set. */
export function createAuditLogsRouter(options: CreateAuditLogsRouterOptions): Router {
  const { mounts = groupRouterMounts(), ...context } = options;
  const router = Router();
  router.use("/audit-logs", (_req, _res, next) => {
    auditHttpStorage.run(context, () => next());
  });
  for (const mount of mounts) {
    router.use(mount.createRouter());
  }
  return router;
}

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
