import { HandledDatabaseError } from "@saflib/drizzle";

/**
 * Superclass for all handled ops db errors.
 */
export class OpsDatabaseError extends HandledDatabaseError {}

/** No token with that id. */
export class OpsTokenNotFoundError extends OpsDatabaseError {}

/** The token exists but was already revoked. */
export class OpsTokenAlreadyRevokedError extends OpsDatabaseError {}

/** No alert with that id. */
export class OpsAlertNotFoundError extends OpsDatabaseError {}

/** No backup with that id. */
export class OpsBackupNotFoundError extends OpsDatabaseError {}

/** Only a failed or suspicious backup can be acknowledged. */
export class OpsBackupNotAcknowledgeableError extends OpsDatabaseError {}

/** Another process already claimed that backup (same claim key). */
export class OpsBackupAlreadyClaimedError extends OpsDatabaseError {}

/** No security scan reports for that kind and target. */
export class OpsSecurityScanNotFoundError extends OpsDatabaseError {}

/** No security scan acknowledgement with that id. */
export class OpsSecurityScanAckNotFoundError extends OpsDatabaseError {}
