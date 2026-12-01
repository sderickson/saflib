import express, { type Express, type Router } from "express";
import type { DbKey } from "@saflib/drizzle";
import { jobsDbManager } from "@saflib/jobs-db/instances";
import { createJobsRouter } from "../src/createJobsRouter.ts";

/** What {@link releaseSlimRouteTest} cleans up. */
export interface JobsSlimRouteLease {
  dbKey: DbKey;
}

export type SlimRouteTestContext = {
  app: Express;
  lease: JobsSlimRouteLease;
  /** The jobs database the app uses. */
  dbKey: DbKey;
};

/**
 * An app mounting only the given group routers through `createJobsRouter`,
 * on a fresh jobs database. Call {@link releaseSlimRouteTest} in `afterAll`.
 */
export function acquireRouterSlimRouteTestMulti(createRouters: Array<() => Router>): SlimRouteTestContext {
  const dbKey = jobsDbManager.connect();
  const app = express();
  app.use(express.json());
  app.use(
    createJobsRouter({
      dbKey,
      mounts: createRouters.map((createRouter) => ({ kind: "router", createRouter })),
    }),
  );
  return { app, dbKey, lease: { dbKey } };
}

/** An app mounting one group router (`handlers/<group>/index.ts`). */
export function acquireRouterSlimRouteTest(createRouter: () => Router): SlimRouteTestContext {
  return acquireRouterSlimRouteTestMulti([createRouter]);
}

export function releaseSlimRouteTest(lease: JobsSlimRouteLease): void {
  jobsDbManager.disconnect(lease.dbKey);
}
