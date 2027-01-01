import path from "node:path";
import { createDevSiteHttpApp } from "./http.ts";
import { startExpressServer } from "@saflib/express";
import { makeSubsystemReporters } from "@saflib/node";
import { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { devSiteDb } from "@saflib/dev-site-db/instances";
import type { DevSiteHttpEnvSchema } from "./env.ts";
import { scheduleWorkflowHistoryPruning } from "./handlers/workflows/index.ts";
import { createSharing } from "./sharing.ts";

/** How {@link startDevSiteService} starts, apart from what's in the environment. */
export type StartDevSiteServiceOptions = {
  /** Default sqlite path when DEV_SITE_DB_PATH is unset. */
  defaultDbPath?: string;
  /** Log prefix for startup messages. Defaults to dev-site-http. */
  logLabel?: string;
  /** It runs on the developer's machine itself, not in a container: it answers only there, and that's where its runner is. */
  onHost?: boolean;
};

/** URLs to print at startup (clickable in most terminals). */
function devSitePublicHttpUrls(
  typedEnv: DevSiteHttpEnvSchema,
  hostPort: string,
  port: number,
): string[] {
  const fromEnv = typedEnv.DEV_SITE_PUBLIC_HTTP_URL
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (fromEnv?.length) {
    return fromEnv;
  }

  const protocol = typedEnv.PROTOCOL ?? "http";
  const host = hostPort.includes(":")
    ? hostPort.slice(0, hostPort.lastIndexOf(":"))
    : hostPort;
  const displayHost =
    host === "0.0.0.0" || host === "::" || host === "" ? "localhost" : host;
  const base = `${protocol}://${displayHost}:${port}`;
  return [base.endsWith("/") ? base : `${base}/`];
}

/**
 * Boot the dev-site HTTP service (API + optional SPA static) from typed env.
 */
export async function startDevSiteService(
  typedEnv: DevSiteHttpEnvSchema,
  options: StartDevSiteServiceOptions = {},
): Promise<void> {
  const logLabel = options.logLabel ?? "dev-site-http";
  const { log, logError } = makeSubsystemReporters("init", "main");
  try {
    log.info(`Starting ${logLabel}...`);

    const defaultDbPath =
      options.defaultDbPath ??
      path.join(process.cwd(), "data", "dev-site.sqlite");
    const dbPath = typedEnv.DEV_SITE_DB_PATH || defaultDbPath;
    const dbKey = devSiteDb.connect({
      onDisk: dbPath,
      pragmas: {
        journal_mode: "WAL",
        busy_timeout: 5000,
      },
    });
    log.info(`Connected to sqlite at ${dbPath}`);

    const hostPort = typedEnv.DEV_SITE_SERVICE_HTTP_HOST || "0.0.0.0:3099";
    const port = parseInt(hostPort.split(":").pop() || "3099", 10);

    const lease = createDevSiteHttpApp({
      devSiteDbKey: dbKey,
      repo_root: typedEnv.DEV_SITE_REPO_ROOT || process.cwd(),
      product_root: typedEnv.DEV_SITE_PRODUCT_ROOT ?? "",
      mainRef: typedEnv.DEV_SITE_MAIN_REF || "main",
      staticDir: typedEnv.DEV_SITE_STATIC_DIR || undefined,
      github_repo: typedEnv.DEV_SITE_GITHUB_REPO || undefined,
      workflow_workspace: typedEnv.DEV_SITE_WORKFLOW_WORKSPACE || undefined,
      ops_dir: typedEnv.DEV_SITE_OPS_DIR || undefined,
      products_dir: typedEnv.DEV_SITE_PRODUCTS_DIR || undefined,
      // The site is usually in a container, and the runner on its host.
      runner: typedEnv.DEV_SITE_RUNNER_DIR ? new RunnerClient(typedEnv.DEV_SITE_RUNNER_DIR, options.onHost ? "127.0.0.1" : "host.docker.internal") : undefined,
    });

    // The main listener does everything; publish it on loopback only. The
    // shared one (optional) is read-only and off until switched on.
    const sharePort = typedEnv.DEV_SITE_SHARE_HTTP_PORT ? parseInt(typedEnv.DEV_SITE_SHARE_HTTP_PORT, 10) : null;
    const shareHostPort = typedEnv.DEV_SITE_SHARE_HOST_PORT ? parseInt(typedEnv.DEV_SITE_SHARE_HOST_PORT, 10) : sharePort;
    const sharing = createSharing(lease.app, { hostPort: sharePort ? shareHostPort : null });
    startExpressServer(sharing.main, { port, host: options.onHost ? "127.0.0.1" : undefined });
    if (sharePort) startExpressServer(sharing.shared, { port: sharePort });
    scheduleWorkflowHistoryPruning();
    for (const url of devSitePublicHttpUrls(typedEnv, hostPort, port)) {
      log.info(`  ➜  Local:   ${url}`);
    }
    if (sharePort) {
      log.info(`  ➜  Shared (read-only, off until switched on in Settings): port ${shareHostPort} on this machine's network address`);
    }
    if (!typedEnv.DEV_SITE_STATIC_DIR) {
      log.info(`${logLabel}: DEV_SITE_STATIC_DIR unset — API only`);
    }
  } catch (error) {
    logError(error);
    throw error;
  }
}
