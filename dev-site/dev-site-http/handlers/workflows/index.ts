import path from "node:path";
import type { IRouter } from "express";
import { createWorkflowsApiRouter } from "@saflib/workflows-http";
import { pruneWorkflowHistory } from "@saflib/workflows";
import { makeSubsystemReporters } from "@saflib/node";
import { registry } from "@saflib/workflows-cli/registry";
import { devSiteHttpStorage } from "../../context.ts";
import { getWorkflowsDbKey } from "../../lib/workflows-db.ts";

/**
 * Mounts `workflows-http`'s router as monolith chrome — the workflows
 * engine's HTTP surface lives here, not as its own service (see
 * `workflows/plans/spec.md`'s Phase 4 notes on why). Serves the
 * shared registry from `@saflib/workflows-cli/registry`.
 */
export function createWorkflowsRouter(): IRouter {
  return createWorkflowsApiRouter({
    dbKey: getWorkflowsDbKey(),
    registry,
    // dev-site-http's own `repo_root` isn't known until *its* per-request
    // context is set up, so this is resolved fresh per request.
    defaultCwd: () => devSiteHttpStorage.getStore()!.repo_root,
    workspace: () => {
      const store = devSiteHttpStorage.getStore()!;
      return store.workflow_workspace
        ? { hostRoot: store.repo_root, root: store.workflow_workspace }
        : undefined;
    },
    plansRoot: () => {
      const store = devSiteHttpStorage.getStore()!;
      // Same `plans/notes/<date>-<name>/` layout the SPA lists and the
      // process templates document (see `plansPrefix` in plan-files.ts).
      return path.join(store.repo_root, store.product_root, "plans", "notes");
    },
  });
}

const PRUNE_FIRST_DELAY_MS = 30_000;
const PRUNE_INTERVAL_MS = 24 * 60 * 60 * 1000;

/**
 * Ages out old runs' logs and raw agent output (`pruneWorkflowHistory`):
 * once shortly after startup, so it never delays the server coming up,
 * then daily for a dev-site left running. Timers are unref'd so they
 * never hold the process open.
 */
export function scheduleWorkflowHistoryPruning(): void {
  const { log, logError } = makeSubsystemReporters(
    "init",
    "prune-workflow-history",
  );
  const prune = async () => {
    try {
      const result = await pruneWorkflowHistory(getWorkflowsDbKey());
      if (result.logRowsDeleted || result.rawRowsDeleted) {
        log.info(
          `Pruned workflow history: ${result.logRowsDeleted} log rows from ${result.runsPruned} runs, ${result.rawRowsDeleted} raw agent outputs${result.vacuumed ? ", vacuumed" : ""}`,
        );
      }
    } catch (error) {
      logError(error);
    }
  };
  setTimeout(() => {
    void prune();
    setInterval(() => void prune(), PRUNE_INTERVAL_MS).unref();
  }, PRUNE_FIRST_DELAY_MS).unref();
}
