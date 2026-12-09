import express, { type Express, type Router } from "express";
import { createGlobalMiddleware } from "@saflib/express";
import { supportDb } from "@saflib/support-db";
import type { DbKey } from "@saflib/drizzle";
import { createSupportRouter, type SupportRouterOptions } from "../router.ts";

/** What {@link releaseSlimRouteTest} cleans up. */
export interface SupportSlimRouteLease {
  dbKey: DbKey;
}

/** The app under test and the support database it uses. */
export type SlimRouteTestContext = {
  app: Express;
  lease: SupportSlimRouteLease;
  dbKey: DbKey;
};

/**
 * An app mounting only the given group routers through `createSupportRouter`,
 * on a fresh support database. Call {@link releaseSlimRouteTest} in `afterAll`.
 */
export function acquireRouterSlimRouteTestMulti(
  createRouters: Array<() => Router>,
  options: Partial<Omit<SupportRouterOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  const dbKey = supportDb.connect();
  const app = express();
  app.use(createGlobalMiddleware());
  app.use(
    createSupportRouter({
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
  options: Partial<Omit<SupportRouterOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  return acquireRouterSlimRouteTestMulti([createRouter], options);
}

/** Disconnect the test's support database. */
export function releaseSlimRouteTest(lease: SupportSlimRouteLease): void {
  supportDb.disconnect(lease.dbKey);
}
