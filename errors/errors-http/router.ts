import { Router } from "express";
import { createDevErrorReportsRouter } from "./handlers/errors/index.ts";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

/**
 * Production error routes (always mounted): every group in `routers.ts`.
 * - `POST /csp-violations`: browser CSP reports
 * - `POST /errors/report`: browser errors from signed-in users
 * - `POST /admin/test-error`: intentional server error (`session: [site-admin]`)
 * - `POST /maintenance/raise-test-error`: jobs chain probe (`background`)
 *
 * `mounts` replaces the group list (route tests mount one).
 */
export function createErrorsRouter(mounts: GroupRouterMount[] = groupRouterMounts()): Router {
  const router = Router();
  for (const mount of mounts) {
    router.use(mount.createRouter());
  }
  return router;
}

/**
 * Development-only error routes:
 * - `POST /errors/record`: browser client error capture (feeds Issues via sinks)
 */
export function createDevErrorsRouter(): Router {
  return createDevErrorReportsRouter();
}
