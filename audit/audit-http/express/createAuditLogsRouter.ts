import { Router } from "express";
import { auditHttpStorage, type AuditHttpContext } from "../context.ts";
import { groupRouterMounts, type GroupRouterMount } from "../routers.ts";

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

/** @deprecated Use {@link createAuditLogsRouter}. */
export function createAuditRouter(options: Pick<AuditHttpContext, "getAuditDbKey">): Router {
  return createAuditLogsRouter(options);
}
