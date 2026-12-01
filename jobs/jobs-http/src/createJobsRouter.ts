import express from "express";
import { createErrorMiddleware } from "@saflib/express";
import type { DbKey } from "@saflib/drizzle";
import { jobsServiceStorage } from "./context.ts";
import { groupRouterMounts, type GroupRouterMount } from "../routers.ts";

/**
 * Options for the admin jobs router mounted into a product public app.
 */
export interface CreateJobsRouterOptions {
  /** Shared jobs DB key (same as `runJobs` / `createJobsApp`). */
  dbKey: DbKey;
  /**
   * The handler groups to mount; defaults to all of them. Route tests mount
   * one.
   */
  mounts?: GroupRouterMount[];
}

/**
 * Admin jobs router for monolith chrome (list/get/cancel-by-chain).
 * Only handles `/jobs/*` — other paths fall through so sibling chrome routers
 * (e.g. cron) can run. Error middleware is scoped to `/jobs` for the same reason.
 */
export function createJobsRouter(
  options: CreateJobsRouterOptions,
): express.Router {
  const router = express.Router();

  const context = {
    dbKey: options.dbKey,
    triggerMap: {},
    operationConfig: {},
    operations: new Map(),
  };

  router.use("/jobs", (_req, _res, next) => {
    jobsServiceStorage.run(context, () => {
      next();
    });
  });
  for (const mount of options.mounts ?? groupRouterMounts()) {
    router.use(mount.createRouter());
  }
  router.use("/jobs", createErrorMiddleware());

  return router;
}
