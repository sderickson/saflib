import { Router } from "express";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

/**
 * Development-only Winston log viewer: every group in `routers.ts`
 * (`GET /dev/logs`, `GET /dev/logs/stream`). Gated on
 * `DEPLOYMENT_NAME=development` and the ring buffer being enabled.
 *
 * `mounts` replaces the group list (route tests mount one).
 */
export function createDevLogsRouter(mounts: GroupRouterMount[] = groupRouterMounts()): Router {
  const router = Router();
  for (const mount of mounts) {
    router.use(mount.createRouter());
  }
  return router;
}
