import { Router } from "express";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

/**
 * Development-only metrics routes: every group in `routers.ts`
 * (`GET /admin/metrics/snapshot`, parsed in-process Prometheus metrics).
 *
 * `mounts` replaces the group list (route tests mount one).
 */
export function createMetricsRouter(mounts: GroupRouterMount[] = groupRouterMounts()): Router {
  const router = Router();
  for (const mount of mounts) {
    router.use(mount.createRouter());
  }
  return router;
}
