import type { Express, Router } from "express";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "@saflib/ops-db";
import { createApp, type OpsRouterOptions } from "../http.ts";

/** What {@link releaseSlimRouteTest} cleans up. */
export interface OpsSlimRouteLease {
  dbKey: DbKey;
}

export type SlimRouteTestContext = {
  app: Express;
  lease: OpsSlimRouteLease;
  /** The ops database the app uses (create tokens and rows in it). */
  dbKey: DbKey;
};

/**
 * An ops app mounting only the given group routers, on a fresh in-memory ops
 * database. Pass `options` for what the routes need (`logsDbKey`,
 * `backups`, ...). Call {@link releaseSlimRouteTest} in `afterAll`.
 */
export function acquireRouterSlimRouteTestMulti(
  createRouters: Array<() => Router>,
  options: Omit<OpsRouterOptions, "dbKey" | "mounts"> = {},
): SlimRouteTestContext {
  const dbKey = opsDb.connect();
  const app = createApp({
    ...options,
    dbKey,
    mounts: createRouters.map((createRouter) => ({ kind: "router", createRouter })),
  });
  return { app, dbKey, lease: { dbKey } };
}

/** An ops app mounting one group router (`handlers/<group>/index.ts`). */
export function acquireRouterSlimRouteTest(
  createRouter: () => Router,
  options: Omit<OpsRouterOptions, "dbKey" | "mounts"> = {},
): SlimRouteTestContext {
  return acquireRouterSlimRouteTestMulti([createRouter], options);
}

export function releaseSlimRouteTest(lease: OpsSlimRouteLease): void {
  opsDb.disconnect(lease.dbKey);
}
