import express, { type Express, type Router } from "express";
import { createGlobalMiddleware } from "@saflib/express";
import { cronDb } from "@saflib/cron-db";
import type { DbKey } from "@saflib/drizzle";
import { createCronRouter, type CronServiceOptions } from "../router.ts";
import { mockEnqueueJob, mockJobs } from "./mock-jobs.ts";

/** What {@link releaseSlimRouteTest} cleans up. */
export interface CronSlimRouteLease {
  dbKey: DbKey;
}

export type SlimRouteTestContext = {
  app: Express;
  lease: CronSlimRouteLease;
  /** The cron database the app uses. */
  dbKey: DbKey;
};

/**
 * An app mounting only the given group routers through `createCronRouter`,
 * on a fresh cron database with the mock jobs (override with `options`).
 * Call {@link releaseSlimRouteTest} in `afterAll`.
 */
export function acquireRouterSlimRouteTestMulti(
  createRouters: Array<() => Router>,
  options: Partial<Omit<CronServiceOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  const dbKey = cronDb.connect();
  const app = express();
  app.use(createGlobalMiddleware());
  app.use(
    createCronRouter({
      jobs: mockJobs,
      enqueueJob: mockEnqueueJob,
      ...options,
      dbKey,
      mounts: createRouters.map((createRouter) => ({ kind: "router", createRouter })),
    }),
  );
  return { app, dbKey, lease: { dbKey } };
}

/** An app mounting one group router (`handlers/<group>/index.ts`). */
export function acquireRouterSlimRouteTest(
  createRouter: () => Router,
  options: Partial<Omit<CronServiceOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  return acquireRouterSlimRouteTestMulti([createRouter], options);
}

export function releaseSlimRouteTest(lease: CronSlimRouteLease): void {
  cronDb.disconnect(lease.dbKey);
}
