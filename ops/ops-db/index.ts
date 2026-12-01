export * from "./errors.ts";
export {
  OPS_TOKEN_PREFIX,
  hashOpsToken,
  looksLikeOpsToken,
  mintOpsToken,
} from "./tokens.ts";
export type { MintedOpsToken } from "./tokens.ts";

export { createToken } from "./queries/ops-tokens/create-token.ts";
export { findActiveByHash } from "./queries/ops-tokens/find-active-by-hash.ts";
export { listTokens } from "./queries/ops-tokens/list-tokens.ts";
export { revokeToken } from "./queries/ops-tokens/revoke-token.ts";
export {
  touchLastUsed,
  LAST_USED_RESOLUTION_MS,
} from "./queries/ops-tokens/touch-last-used.ts";
export type {
  CreateTokenParams,
  CreateTokenResult,
} from "./queries/ops-tokens/create-token.ts";
export type { FindActiveByHashResult } from "./queries/ops-tokens/find-active-by-hash.ts";
export type { ListTokensResult } from "./queries/ops-tokens/list-tokens.ts";
export type { RevokeTokenResult } from "./queries/ops-tokens/revoke-token.ts";
export type { TouchLastUsedResult } from "./queries/ops-tokens/touch-last-used.ts";
export { recordBoot } from "./queries/ops-boots/record-boot.ts";
export { listBoots, countBootsSince } from "./queries/ops-boots/list-boots.ts";
export type {
  RecordBootParams,
  RecordBootResult,
} from "./queries/ops-boots/record-boot.ts";
export type {
  ListBootsParams,
  ListBootsResult,
  CountBootsSinceResult,
} from "./queries/ops-boots/list-boots.ts";
export {
  findActiveGraphKey,
  getOrCreateSigningKey,
  revokeGraphKey,
} from "./queries/ops-graph-keys/graph-keys.ts";
export {
  ackAlert,
  listAlerts,
  pruneResolvedAlerts,
  resolveAlert,
  upsertAlerts,
} from "./queries/ops-alerts/alerts.ts";
export type { AckAlertResult, IncomingAlert, ListAlertsParams, ResolveAlertResult } from "./queries/ops-alerts/alerts.ts";
export {
  claimNotification,
  getNotifierState,
  releaseNotification,
} from "./queries/ops-notifier/notifier-state.ts";
export type { ClaimNotificationParams, ClaimNotificationResult } from "./queries/ops-notifier/notifier-state.ts";
export {
  getLatestDependencyCheck,
  recordDependencyCheck,
} from "./queries/ops-dependency-checks/dependency-checks.ts";
export { recordSecurityScan } from "./queries/ops-security-scans/record-security-scan.ts";
export type { RecordSecurityScanParams } from "./queries/ops-security-scans/record-security-scan.ts";
export { listLatestSecurityScans } from "./queries/ops-security-scans/list-latest-security-scans.ts";
export { listSecurityScanHistory } from "./queries/ops-security-scans/list-security-scan-history.ts";
export { pruneSecurityScans } from "./queries/ops-security-scans/prune-security-scans.ts";
export { ackSecurityScanRules } from "./queries/ops-security-scans/ack-security-scan-rules.ts";
export type { AckSecurityScanRulesParams } from "./queries/ops-security-scans/ack-security-scan-rules.ts";
export { listSecurityScanAcks } from "./queries/ops-security-scans/list-security-scan-acks.ts";
export { removeSecurityScanAck } from "./queries/ops-security-scans/remove-security-scan-ack.ts";
export { removeSecurityScan } from "./queries/ops-security-scans/remove-security-scan.ts";
export { opsTokenScopes } from "./schema.ts";
export type { OpsAlert, OpsBoot, OpsDependencyCheck, OpsGraphKey, OpsNotifierState, OpsToken, OpsTokenScope } from "./schema.ts";

import { opsDbManager } from "./instances.ts";

/**
 * For managing connections to the ops database.
 */
export const opsDb = opsDbManager.publicInterface();
export { claimBackup } from "./queries/ops-backups/claim-backup.ts";
export { finishBackup } from "./queries/ops-backups/finish-backup.ts";
export { listBackups } from "./queries/ops-backups/list-backups.ts";
export { getLatestPassedBackup } from "./queries/ops-backups/get-latest-passed-backup.ts";
export { getLatestInspectedBackup } from "./queries/ops-backups/get-latest-inspected-backup.ts";
export { ackBackup } from "./queries/ops-backups/ack-backup.ts";
export type { AckBackupParams } from "./queries/ops-backups/ack-backup.ts";
export { getBackup } from "./queries/ops-backups/get-backup.ts";
export { recordBackupVerification } from "./queries/ops-backups/record-backup-verification.ts";
export { listBackupsStartedBefore } from "./queries/ops-backups/list-backups-started-before.ts";
export { markBackupsDeleted } from "./queries/ops-backups/mark-backups-deleted.ts";
export { failStaleBackups } from "./queries/ops-backups/fail-stale-backups.ts";
export { opsBackupStatuses, opsBackupTags } from "./schema.ts";
export type { OpsBackup, OpsBackupStatus, OpsBackupTag } from "./schema.ts";
export type { OpsSecurityScanEntity, OpsSecurityScanKind, OpsSecurityScanStatus, OpsSecurityScanAckEntity } from "./schema.ts";
