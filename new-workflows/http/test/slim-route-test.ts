import express, { type Express, type Router } from "express";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/drizzle";
import { HelloWorkflowDefinition } from "@saflib/new-workflows";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { createNewWorkflowsRouter, type CreateNewWorkflowsRouterOptions } from "../index.ts";

/** What {@link releaseSlimRouteTest} cleans up. */
export interface NewWorkflowsSlimRouteLease {
  dbKey: DbKey;
}

export type SlimRouteTestContext = {
  app: Express;
  lease: NewWorkflowsSlimRouteLease;
  /** The workflows database the app uses. */
  dbKey: DbKey;
  /** A fresh temp directory: the default cwd for new runs. */
  cwd: string;
};

/**
 * An app mounting only the given group routers (under `/api`, as in
 * production), on a fresh workflows database, with the hello workflow
 * registered and a temp directory as the default cwd. Override any router
 * option with `options`. Call {@link releaseSlimRouteTest} in `afterAll`.
 */
export function acquireRouterSlimRouteTestMulti(
  createRouters: Array<() => Router>,
  options: Partial<Omit<CreateNewWorkflowsRouterOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  const dbKey = newWorkflowsDbManager.connect();
  const cwd = mkdtempSync(path.join(tmpdir(), "new-workflows-http-"));
  const app = express();
  app.use(
    createNewWorkflowsRouter({
      registry: [HelloWorkflowDefinition],
      defaultCwd: cwd,
      plansRoot: path.join(cwd, "plans"),
      ...options,
      dbKey,
      mounts: createRouters.map((createRouter) => ({ kind: "router", createRouter })),
    }),
  );
  return { app, dbKey, cwd, lease: { dbKey } };
}

/** An app mounting one group router (`handlers/<group>/index.ts`). */
export function acquireRouterSlimRouteTest(
  createRouter: () => Router,
  options: Partial<Omit<CreateNewWorkflowsRouterOptions, "dbKey" | "mounts">> = {},
): SlimRouteTestContext {
  return acquireRouterSlimRouteTestMulti([createRouter], options);
}

export function releaseSlimRouteTest(lease: NewWorkflowsSlimRouteLease): void {
  newWorkflowsDbManager.disconnect(lease.dbKey);
}
