import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createAccessRouter } from "./handlers/access/index.ts";
import { createHealthRouter } from "./handlers/health/index.ts";
import { createDigestRouter } from "./handlers/digest/index.ts";
import { createDeploysRouter } from "./handlers/deploys/index.ts";
import { createAuditRouter } from "./handlers/audit/index.ts";
import { createSupportRouter } from "./handlers/support/index.ts";
import { createSecurityScansRouter } from "./handlers/security-scans/index.ts";
import { createBackupsRouter } from "./handlers/backups/index.ts";
import { createDependenciesRouter } from "./handlers/dependencies/index.ts";
import { createLogsRouter } from "./handlers/logs/index.ts";
import { createDiagnosticsRouter } from "./handlers/diagnostics/index.ts";
import { createMetricsRouter } from "./handlers/metrics/index.ts";
import { createGraphsRouter } from "./handlers/graphs/index.ts";
import { createAlertsRouter } from "./handlers/alerts/index.ts";
import { createIssuesRouter } from "./handlers/issues/index.ts";
import { createTokensRouter } from "./handlers/tokens/index.ts";
// END WORKFLOW AREA

/** A group router this package mounts (see {@link groupRouterMounts}). */
export type GroupRouterMount = {
  kind: "router";
  createRouter: () => Router;
};

/**
 * Every ops handler group, in mount order. `express/add-handler` adds new
 * groups inside the workflow areas.
 */
export function groupRouterMounts(): GroupRouterMount[] {
  return [
    // BEGIN WORKFLOW AREA router-mounts FOR express/add-handler
    { kind: "router", createRouter: createAccessRouter },
    { kind: "router", createRouter: createHealthRouter },
    { kind: "router", createRouter: createDigestRouter },
    { kind: "router", createRouter: createDeploysRouter },
    { kind: "router", createRouter: createAuditRouter },
    { kind: "router", createRouter: createSupportRouter },
    { kind: "router", createRouter: createSecurityScansRouter },
    { kind: "router", createRouter: createBackupsRouter },
    { kind: "router", createRouter: createDependenciesRouter },
    { kind: "router", createRouter: createLogsRouter },
    { kind: "router", createRouter: createDiagnosticsRouter },
    { kind: "router", createRouter: createMetricsRouter },
    { kind: "router", createRouter: createGraphsRouter },
    { kind: "router", createRouter: createAlertsRouter },
    { kind: "router", createRouter: createIssuesRouter },
    { kind: "router", createRouter: createTokensRouter },
    // END WORKFLOW AREA
  ];
}
