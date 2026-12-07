import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsSecurityScansSpec } from "@saflib/ops-spec/operations/listOpsSecurityScans";
import { listOpsSecurityScansHandler } from "./list.ts";
import { operationJsonSpec as reportOpsSecurityScanSpec } from "@saflib/ops-spec/operations/reportOpsSecurityScan";
import { reportOpsSecurityScanHandler } from "./report.ts";
import { operationJsonSpec as removeOpsSecurityScanSpec } from "@saflib/ops-spec/operations/removeOpsSecurityScan";
import { removeOpsSecurityScanHandler } from "./remove.ts";
import { operationJsonSpec as listOpsSecurityScanHistorySpec } from "@saflib/ops-spec/operations/listOpsSecurityScanHistory";
import { listOpsSecurityScanHistoryHandler } from "./list-history.ts";
import { operationJsonSpec as ackOpsSecurityScanFindingsSpec } from "@saflib/ops-spec/operations/ackOpsSecurityScanFindings";
import { ackOpsSecurityScanFindingsHandler } from "./ack.ts";
import { operationJsonSpec as removeOpsSecurityScanAckSpec } from "@saflib/ops-spec/operations/removeOpsSecurityScanAck";
import { removeOpsSecurityScanAckHandler } from "./remove-ack.ts";
// END WORKFLOW AREA

/** Ops routes for security scan reports and acknowledgements. Each operation is mounted from its own spec. */
export function createSecurityScansRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsSecurityScansSpec, listOpsSecurityScansHandler);
  registerRoute(router, reportOpsSecurityScanSpec, reportOpsSecurityScanHandler);
  registerRoute(router, removeOpsSecurityScanSpec, removeOpsSecurityScanHandler);
  registerRoute(router, listOpsSecurityScanHistorySpec, listOpsSecurityScanHistoryHandler);
  registerRoute(router, ackOpsSecurityScanFindingsSpec, ackOpsSecurityScanFindingsHandler);
  registerRoute(router, removeOpsSecurityScanAckSpec, removeOpsSecurityScanAckHandler);
  // END WORKFLOW AREA

  return router;
}
