import { AsyncLocalStorage } from "node:async_hooks";
import type { DbKey } from "@saflib/drizzle";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import type { JobTriggerMap } from "./annotate-spec-inventory-jobs.ts";

export interface DevSiteHttpContext {
  dbKey: DbKey;
  repo_root: string;
  product_root: string;
  mainRef: string;
  /** Where workflow steps run instead of in `repo_root`; see `DEV_SITE_WORKFLOW_WORKSPACE`. */
  workflow_workspace?: string;
  /** GitHub `owner/name` for UI source/commit links. */
  github_repo?: string;
  /** Where `saf-dev-site up` puts the product list and its ops sessions; unset otherwise. */
  ops_dir?: string;
  /** Each product's git directory, by product id, for reviewing their branches; unset without `saf-dev-site up`. */
  products_dir?: string;
  /** The agent job runner `saf-dev-site up` starts; unset otherwise. */
  runner?: RunnerClient;
  /** On-disk sqlite path when available; undefined for `:memory:`. */
  dbPath?: string;
  /**
   * Product job trigger map (caller → targets). When set, Spec inventory
   * operations are annotated with `enqueues` / `enqueued_by`.
   */
  jobTriggerMap?: JobTriggerMap;
}

export const devSiteHttpStorage = new AsyncLocalStorage<DevSiteHttpContext>();

export function getDevSiteHttpContext(): DevSiteHttpContext {
  const ctx = devSiteHttpStorage.getStore();
  if (!ctx) {
    throw new Error("DevSiteHttpContext not set — are you outside a request?");
  }
  return ctx;
}
