import express, { type IRouter, type Request } from "express";
import { createErrorMiddleware, createGlobalMiddleware } from "@saflib/express";
import type { DbKey, DbOptions } from "@saflib/drizzle";
import { opsDb } from "@saflib/ops-db";
import { opsServiceStorage, type OpsServiceContext } from "./context.ts";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";
import {
  createOpsTokenSecurityResolver,
  type OpsTokenResolverOptions,
} from "./auth/ops-token-resolver.ts";
import { processCheck } from "./health/builtin-checks.ts";
import { markReleasedTicketsDeployed, recordCurrentBoot } from "./boot.ts";
import { ensureIngestTokens } from "./ingest-token/ensure-ingest-tokens.ts";
import { registerHealthCheckMetric } from "./health/health-metric.ts";
import { readManifest } from "./dependencies/manifest.ts";
import { startDependencyChecks } from "./dependencies/scheduler.ts";
import { hostOsFromPrometheus } from "./dependencies/host-os.ts";
import { SAFLIB_ACCEPTED_ADVISORIES, type AcceptedAdvisory } from "./dependencies/accepted.ts";
import { registerDependencyMetrics } from "./dependencies/metrics.ts";
import type { BuildInfo, ReleaseInfo } from "@saflib/node/git-hashes";
import type { HealthCheck } from "./health/types.ts";
import type { OpsMetricsConfig } from "./metrics/prometheus.ts";
import type { DigestTileProvider } from "./digest/tiles.ts";
import { builtInProbes, RunRegistry, type DiagnosticProbe } from "./diagnostics/probes.ts";
import type { OpsAuditSource } from "./audit/source.ts";
import type { OpsSupportSource } from "./support/source.ts";
import type { OpsBackupsConfig } from "./backups/runner.ts";
import { startBackups } from "./backups/scheduler.ts";
import type { ExternalBackupsSource } from "./backups/external.ts";
import { backupsTile } from "./backups/tile.ts";
import { securityScansTile } from "./security-scans/tile.ts";
import { registerSecurityScanMetrics } from "./security-scans/metrics.ts";

/** Options for {@link createOpsRouter}: the ops database, health checks, and which optional features (logs, issues, metrics, backups, …) the product enables. */
export interface OpsRouterOptions {
  /** Connection to the ops database; connects with `dbOptions` when omitted. */
  dbKey?: DbKey;
  dbOptions?: DbOptions;
  /**
   * Health checks for `GET /ops/health`. A `process` check is always added;
   * products typically add `diskCheck` for their data volume and probes for
   * their databases.
   */
  healthChecks?: HealthCheck[];
  /** Rate limit settings for ops-token requests. */
  rateLimits?: OpsTokenResolverOptions;
  /**
   * The persisted logs database (`@saflib/node-log-db`). When omitted, the
   * log endpoints respond 404.
   */
  logsDbKey?: DbKey;
  /**
   * The issues database (`@saflib/errors-db`). When omitted, the issue
   * endpoints respond 404.
   */
  issuesDbKey?: DbKey;
  /** Build metadata override (tests); defaults to the image's `/etc/saf/build.json`. */
  buildInfo?: BuildInfo;
  /**
   * Metrics query proxy (`/ops/metrics/*`). Requires the host's
   * prom-label-proxy; when omitted, the metrics endpoints respond 404.
   */
  metrics?: OpsMetricsConfig;
  /**
   * Status tiles for the admin Overview beyond the ops API's own: background
   * jobs, cron, audit log (see their packages' providers) and the product's
   * customer queues. A tile with tone `bad` counts toward needs_attention.
   */
  digestTiles?: DigestTileProvider[];
  /**
   * Self-test probes beyond the ops API's own (client errors, server error,
   * warn log, slow request, test alert): e.g. a failing background job or an
   * audit event (see the jobs and audit packages' providers).
   */
  diagnosticProbes?: DiagnosticProbe[];
  /**
   * The product's audit log, readable at `GET /ops/audit` (sign-ins, account
   * changes, admin actions) so an agent can spot unusual activity. See
   * `opsAuditSource` in `@saflib/audit-http`. Omitted: the endpoint 404s.
   */
  audit?: OpsAuditSource;
  /**
   * The product's support tickets, at `/ops/support/*`: agents list and read
   * them and, with `ops:support`, draft replies and post staff notes (people
   * send replies from admin). See `opsSupportSource` in
   * `@saflib/support-http`. Omitted: the endpoints 404.
   */
  support?: OpsSupportSource;
  /**
   * The app's own backups: which SQLite databases, the backups store (a
   * bucket of its own), and retention (days; keep it well under what the
   * product's terms allow for holding deleted data). Backups run daily, at
   * each deploy and by hand, are checked and read back, and show on Status.
   * Omitted: none, and a production Status tile says so.
   */
  backups?: OpsBackupsConfig;
  /**
   * For a product without `backups` that's backed up some other way: what
   * covers it, e.g. "Daily disk snapshots". The Status tile shows this
   * instead of a warning. It's a statement, not a check, so add a health
   * check for the backups' age too.
   */
  backedUpElsewhere?: string;
  /**
   * Backups the product makes outside the app (database dumps, say), listed
   * on the Backups page. Without `backups`, the Status tile goes by the
   * newest of them.
   */
  externalBackups?: ExternalBackupsSource;
  /**
   * Daily dependency checks (OSV advisories, npm latest) of the image's
   * lockfile. On by default when a lockfile exists at
   * `SAF_LOCKFILE`/`/app/package-lock.json` (built images); `false` turns
   * them off. Tests pass a manifest and drive `runDependencyCheckOnce`.
   *
   * `acceptedAdvisories` lists advisories the product lives with for now
   * (no upstream fix, unused code path): still reported, never actionable.
   * Give each a reason and, ideally, an `until` date to look again. They add
   * to `SAFLIB_ACCEPTED_ADVISORIES` (for packages saflib brings in).
   */
  dependencies?: false | { lockfilePath?: string; acceptedAdvisories?: AcceptedAdvisory[] };
  /** Release stamp override (tests); defaults to `/etc/saf/release/release.json`. */
  releaseInfo?: ReleaseInfo;
  /**
   * Where to keep the ops tokens the platform's Alertmanager and log shipper
   * post with, one each with only its own scope (a folder in the app's data
   * volume). In production the router keeps them there, and `saf-deploy up`
   * hands them to the platform. Unset: no tokens are made, and they need
   * ones placed by hand.
   */
  ingestTokenDir?: string;
  /**
   * The handler groups to mount; defaults to all of them. Route tests mount
   * one (see `test/slim-route-test.ts`).
   */
  mounts?: GroupRouterMount[];
  /**
   * The product's own ops routes (paths under `/ops/`), mounted after the
   * built-in ones and served like them: the same ops token (or site-admin
   * session), rate limits, audit and error handling. Register each route
   * with {@link registerOpsRoute} and its spec's `security`, e.g.
   * `ops-token: [ops:read]` with the scheme from
   * `@saflib/ops-spec/security-schemes/ops-token.yaml`.
   */
  routers?: IRouter[];
}

/**
 * True for requests the ops API authenticates itself (`/ops/*`, by ops
 * token). Products pass this as `deferAuth` to `createProductHttpApp` so the
 * global session gate lets them through to the operation's own `security`.
 * Session requests to `/ops/*` (site admins, from the admin SPA) are
 * deferred too and checked by the operation's session alternative. Token
 * admin (`/admin/ops-tokens`) is NOT deferred: session only.
 */
export function isOpsApiRequest(req: Request): boolean {
  return req.path === "/ops" || req.path.startsWith("/ops/");
}

function isOpsPath(path: string): boolean {
  return (
    path === "/ops" ||
    path.startsWith("/ops/") ||
    path === "/admin/ops-tokens" ||
    path.startsWith("/admin/ops-tokens/")
  );
}

/**
 * Router for the ops API and ops token admin. Only handles its own paths;
 * everything else falls through to sibling routers.
 */
/**
 * Development stacks don't run Prometheus. Without an explicit proxy URL
 * there, metrics are off (endpoints 404, the digest skips them) rather than
 * failing every query with a 502 that becomes an issue.
 */
export function effectiveMetricsConfig(
  metrics: OpsMetricsConfig | undefined,
  env: NodeJS.ProcessEnv = process.env,
): OpsMetricsConfig | undefined {
  if (!metrics) return undefined;
  const explicit = metrics.proxyUrl ?? env.PROM_LABEL_PROXY_URL;
  if (!explicit && env.DEPLOYMENT_NAME === "development") return undefined;
  return metrics;
}

export function createOpsRouter(options: OpsRouterOptions = {}) {
  const dbKey = options.dbKey ?? opsDb.connect(options.dbOptions);
  const metrics = effectiveMetricsConfig(options.metrics);
  const context: OpsServiceContext = {
    dbKey,
    opsTokenResolver: createOpsTokenSecurityResolver(() => dbKey, options.rateLimits),
    healthChecks: [processCheck(), ...(options.healthChecks ?? [])],
    logsDbKey: options.logsDbKey,
    issuesDbKey: options.issuesDbKey,
    metrics,
    digestTiles: options.digestTiles,
    audit: options.audit,
    support: options.support,
    backups: options.backups ? { dbKey, config: options.backups } : undefined,
    externalBackups: options.externalBackups,
    diagnostics: {
      probes: [
        ...builtInProbes({
          dbKey,
          issuesDbKey: options.issuesDbKey,
          logsDbKey: options.logsDbKey,
          metricsEnabled: !!metrics,
          alertmanagerUrl: process.env.ALERTMANAGER_URL,
          saf_app: metrics?.app,
        }),
        ...(options.diagnosticProbes ?? []),
      ],
      registry: new RunRegistry(),
    },
    // Each router creation is one process start in production.
    currentBoot: recordCurrentBoot(dbKey, options.buildInfo, options.releaseInfo),
    acceptedAdvisories: [
      ...SAFLIB_ACCEPTED_ADVISORIES,
      ...(options.dependencies ? (options.dependencies.acceptedAdvisories ?? []) : []),
    ],
  };
  // Backups and security scans get a Status tile whether or not they're set
  // up (production without them says so).
  context.digestTiles = [backupsTile(context.backups, options.backedUpElsewhere, options.externalBackups), securityScansTile(dbKey), ...(options.digestTiles ?? [])];
  registerSecurityScanMetrics(dbKey);
  if (process.env.NODE_ENV !== "test") {
    void markReleasedTicketsDeployed(options.support, options.releaseInfo);
  }
  if (context.backups && process.env.NODE_ENV !== "test") {
    startBackups(context.backups, {
      // A deploy backup when this process is the first of a new build.
      buildRef: context.currentBoot.then((b) => (b?.new_build ? b.build_ref : null)),
    });
  }
  if (options.ingestTokenDir && process.env.NODE_ENV === "production") {
    void ensureIngestTokens(dbKey, options.ingestTokenDir);
  }
  registerHealthCheckMetric(context.healthChecks);
  const manifest =
    options.dependencies === false || process.env.NODE_ENV === "test"
      ? undefined
      : readManifest(options.dependencies?.lockfilePath);
  if (manifest) {
    const metricsConfig = metrics;
    startDependencyChecks({
      dbKey,
      manifest,
      // The server's OS gets the same end-of-life check as the image's.
      hostOs: metricsConfig ? () => hostOsFromPrometheus(metricsConfig) : undefined,
    });
    context.dependencyChecks = true;
    registerDependencyMetrics(dbKey, context.acceptedAdvisories ?? []);
  }
  const inner = express.Router();
  inner.use((_req, _res, next) => {
    opsServiceStorage.run(context, () => next());
  });
  for (const mount of options.mounts ?? groupRouterMounts()) {
    inner.use(mount.createRouter());
  }
  for (const productRouter of options.routers ?? []) {
    inner.use(productRouter);
  }
  inner.use(createErrorMiddleware());

  const router = express.Router();
  router.use((req, res, next) => {
    if (!isOpsPath(req.path)) {
      next();
      return;
    }
    inner(req, res, next);
  });
  return router;
}

/** Standalone app (tests, or running the ops API on its own). */
export function createApp(options: OpsRouterOptions = {}) {
  const app = express();
  app.set("trust proxy", 1);
  app.use(createGlobalMiddleware());
  app.use(createOpsRouter(options));
  return app;
}
