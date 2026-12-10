import * as json from "./dist/openapi.json" with { type: "json" };
import type { paths, operations, components } from "./dist/openapi.d.ts";
import {
  type ExtractRequestBody,
  type ExtractResponseBody,
  castJson,
} from "@saflib/openapi";

/**
 * For validating Express requests and responses.
 */
export const jsonSpec = castJson(json);

export type { paths };

export type OpsHealth = components["schemas"]["OpsHealth"];
export type OpsHealthCheck = components["schemas"]["OpsHealthCheck"];
export type OpsTokenResponse = components["schemas"]["OpsToken"];
export type OpsBootResponse = components["schemas"]["OpsBoot"];
export type OpsLogEntryResponse = components["schemas"]["OpsLogEntry"];
export type OpsLogGroupResponse = components["schemas"]["OpsLogGroup"];
export type OpsLogTemplateResponse = components["schemas"]["OpsLogTemplate"];
export type OpsIssueResponse = components["schemas"]["OpsIssue"];
export type OpsIssueOccurrenceResponse = components["schemas"]["OpsIssueOccurrence"];
export type OpsDigest = components["schemas"]["OpsDigest"];
export type OpsMetricsResult = components["schemas"]["OpsMetricsResult"];
export type OpsAlertResponse = components["schemas"]["OpsAlert"];
export type OpsDependencies = components["schemas"]["OpsDependencies"];

/** Response bodies for ops API routes, by operationId and status. */
export type OpsResponseBody = ExtractResponseBody<operations>;

/** Request bodies for ops API routes, by operationId. */
export type OpsRequestBody = ExtractRequestBody<operations>;
export type OpsDigestTile = components["schemas"]["OpsDigestTile"];
export type OpsDiagnosticProbe = components["schemas"]["OpsDiagnosticProbe"];
export type OpsAuditEvent = components["schemas"]["OpsAuditEvent"];
export type OpsBackupResponse = components["schemas"]["OpsBackup"];
/** One security scan report as the ops API returns it (findings under `untrusted`). */
export type OpsSecurityScanResponse = components["schemas"]["OpsSecurityScan"];
/** A support ticket in an agent's list; the subject is under `untrusted`. */
export type OpsSupportTicket = components["schemas"]["OpsSupportTicket"];
/** A support ticket with its thread, notes, drafts and context, for an agent. */
export type OpsSupportTicketDetail = components["schemas"]["OpsSupportTicketDetail"];
/** A staff-only note on a support ticket. */
export type OpsSupportNote = components["schemas"]["OpsSupportNote"];
/** A reply an agent drafted for staff to review and send. */
export type OpsSupportDraft = components["schemas"]["OpsSupportDraft"];
