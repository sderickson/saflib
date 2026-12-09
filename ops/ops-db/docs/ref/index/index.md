[**@saflib/ops-db**](../index.md)

---

# index

## Classes

| Class                                                                           | Description                                                   |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [OpsAlertNotFoundError](classes/OpsAlertNotFoundError.md)                       | No alert with that id.                                        |
| [OpsBackupAlreadyClaimedError](classes/OpsBackupAlreadyClaimedError.md)         | Another process already claimed that backup (same claim key). |
| [OpsBackupNotAcknowledgeableError](classes/OpsBackupNotAcknowledgeableError.md) | Only a failed or suspicious backup can be acknowledged.       |
| [OpsBackupNotFoundError](classes/OpsBackupNotFoundError.md)                     | No backup with that id.                                       |
| [OpsDatabaseError](classes/OpsDatabaseError.md)                                 | Superclass for all handled ops db errors.                     |
| [OpsSecurityScanAckNotFoundError](classes/OpsSecurityScanAckNotFoundError.md)   | No security scan acknowledgement with that id.                |
| [OpsSecurityScanNotFoundError](classes/OpsSecurityScanNotFoundError.md)         | No security scan reports for that kind and target.            |
| [OpsTokenAlreadyRevokedError](classes/OpsTokenAlreadyRevokedError.md)           | The token exists but was already revoked.                     |
| [OpsTokenNotFoundError](classes/OpsTokenNotFoundError.md)                       | No token with that id.                                        |

## Interfaces

| Interface                                                          | Description                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [OpsAlert](interfaces/OpsAlert.md)                                 | An alert received from Alertmanager, one row per alert fingerprint (its label set). Re-firing after a resolve updates the row and clears the ack.                                                                                                                                       |
| [OpsBackup](interfaces/OpsBackup.md)                               | One backup of one database: made (VACUUM INTO), checked, compressed and uploaded to the backups store. `claim_key` makes each scheduled backup happen once even with two processes (blue/green) running.                                                                                |
| [OpsBoot](interfaces/OpsBoot.md)                                   | One process start. Rows whose build or release differs from the previous start for the same service are deploys (`new_build`); the rest are restarts.                                                                                                                                   |
| [OpsDependencyCheck](interfaces/OpsDependencyCheck.md)             | One dependency check (OSV advisories, npm latest versions) of the deployed lockfile. `report` is the JSON report; the newest row is current.                                                                                                                                            |
| [OpsGraphKey](interfaces/OpsGraphKey.md)                           | HMAC keys for signed graph links (`/ops/metrics/graph.*`). The newest active key signs; any active key verifies. Created on first use, so there is no secret to deploy. Revoking a key breaks every link it signed.                                                                     |
| [OpsNotifierState](interfaces/OpsNotifierState.md)                 | Rate-limit and batching state for one notification channel (e.g. "email"). Events after `cursor` haven't been sent; the cursor only moves when a notification goes out, so rate-limited events roll into the next.                                                                      |
| [OpsSecurityScanAckEntity](interfaces/OpsSecurityScanAckEntity.md) | Someone's acknowledgement that one finding rule (a CVE, a ZAP alert id, a testssl check) on one scan (kind and target) is accepted until a revisit date: until then, findings with that rule don't count toward the scan's status. Acknowledging again replaces the note, date and who. |
| [OpsSecurityScanEntity](interfaces/OpsSecurityScanEntity.md)       | One report of one security scan of one target (a host, an image, a VM), posted by a runner through `POST /ops/security-scans`. The latest report per kind and target is the current state; older ones are history.                                                                      |
| [OpsToken](interfaces/OpsToken.md)                                 | A machine credential for the ops API. Only the SHA-256 of the token is stored; the plaintext is shown once, at creation.                                                                                                                                                                |

## Type Aliases

| Type Alias                                                     | Description                                                |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| [OpsBackupStatus](type-aliases/OpsBackupStatus.md)             | -                                                          |
| [OpsBackupTag](type-aliases/OpsBackupTag.md)                   | -                                                          |
| [OpsSecurityScanKind](type-aliases/OpsSecurityScanKind.md)     | One of `opsSecurityScanKinds`: the tool that ran the scan. |
| [OpsSecurityScanStatus](type-aliases/OpsSecurityScanStatus.md) | One of `opsSecurityScanStatuses`: pass, warn or fail.      |
| [OpsTokenScope](type-aliases/OpsTokenScope.md)                 | -                                                          |

## Variables

| Variable                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [opsBackupStatuses](variables/opsBackupStatuses.md) | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| [opsBackupTags](variables/opsBackupTags.md)         | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| [opsDb](variables/opsDb.md)                         | For managing connections to the ops database.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [opsTokenScopes](variables/opsTokenScopes.md)       | `ops:read`: every GET. `ops:triage`: issue status changes and alert acks. `ops:alerts-ingest`: only posting alerts (Alertmanager's webhook token). `ops:exchange`: trade this token for a short-lived one (never granted to the exchanged token itself). `ops:query`: read-only SQL over the logs DB (broader than the curated endpoints, so not part of `ops:read`). `ops:report`: only posting security scan reports (a scan runner's token). `ops:logs-ingest`: only posting platform log lines (the log shipper's token). `ops:support`: drafting replies to support tickets and posting staff notes on them (an agent answering support; people send the replies). |

## References

### ackAlert

Re-exports [ackAlert](../queries/ops-alerts/alerts/variables/ackAlert.md)

---

### AckAlertResult

Re-exports [AckAlertResult](../queries/ops-alerts/alerts/type-aliases/AckAlertResult.md)

---

### ackBackup

Re-exports [ackBackup](../queries/ops-backups/ack-backup/variables/ackBackup.md)

---

### AckBackupParams

Re-exports [AckBackupParams](../queries/ops-backups/ack-backup/interfaces/AckBackupParams.md)

---

### ackSecurityScanRules

Re-exports [ackSecurityScanRules](../queries/ops-security-scans/ack-security-scan-rules/variables/ackSecurityScanRules.md)

---

### AckSecurityScanRulesParams

Re-exports [AckSecurityScanRulesParams](../queries/ops-security-scans/ack-security-scan-rules/interfaces/AckSecurityScanRulesParams.md)

---

### claimBackup

Re-exports [claimBackup](../queries/ops-backups/claim-backup/variables/claimBackup.md)

---

### claimNotification

Re-exports [claimNotification](../queries/ops-notifier/notifier-state/variables/claimNotification.md)

---

### ClaimNotificationParams

Re-exports [ClaimNotificationParams](../queries/ops-notifier/notifier-state/interfaces/ClaimNotificationParams.md)

---

### ClaimNotificationResult

Re-exports [ClaimNotificationResult](../queries/ops-notifier/notifier-state/type-aliases/ClaimNotificationResult.md)

---

### countBootsSince

Re-exports [countBootsSince](../queries/ops-boots/list-boots/variables/countBootsSince.md)

---

### CountBootsSinceResult

Re-exports [CountBootsSinceResult](../queries/ops-boots/list-boots/type-aliases/CountBootsSinceResult.md)

---

### createToken

Re-exports [createToken](../queries/ops-tokens/create-token/variables/createToken.md)

---

### CreateTokenParams

Re-exports [CreateTokenParams](../queries/ops-tokens/create-token/interfaces/CreateTokenParams.md)

---

### CreateTokenResult

Re-exports [CreateTokenResult](../queries/ops-tokens/create-token/type-aliases/CreateTokenResult.md)

---

### failStaleBackups

Re-exports [failStaleBackups](../queries/ops-backups/fail-stale-backups/variables/failStaleBackups.md)

---

### findActiveByHash

Re-exports [findActiveByHash](../queries/ops-tokens/find-active-by-hash/variables/findActiveByHash.md)

---

### FindActiveByHashResult

Re-exports [FindActiveByHashResult](../queries/ops-tokens/find-active-by-hash/type-aliases/FindActiveByHashResult.md)

---

### findActiveGraphKey

Re-exports [findActiveGraphKey](../queries/ops-graph-keys/graph-keys/variables/findActiveGraphKey.md)

---

### finishBackup

Re-exports [finishBackup](../queries/ops-backups/finish-backup/variables/finishBackup.md)

---

### getBackup

Re-exports [getBackup](../queries/ops-backups/get-backup/variables/getBackup.md)

---

### getLatestDependencyCheck

Re-exports [getLatestDependencyCheck](../queries/ops-dependency-checks/dependency-checks/variables/getLatestDependencyCheck.md)

---

### getLatestInspectedBackup

Re-exports [getLatestInspectedBackup](../queries/ops-backups/get-latest-inspected-backup/variables/getLatestInspectedBackup.md)

---

### getLatestPassedBackup

Re-exports [getLatestPassedBackup](../queries/ops-backups/get-latest-passed-backup/variables/getLatestPassedBackup.md)

---

### getNotifierState

Re-exports [getNotifierState](../queries/ops-notifier/notifier-state/variables/getNotifierState.md)

---

### getOrCreateSigningKey

Re-exports [getOrCreateSigningKey](../queries/ops-graph-keys/graph-keys/variables/getOrCreateSigningKey.md)

---

### hashOpsToken

Re-exports [hashOpsToken](../tokens/functions/hashOpsToken.md)

---

### IncomingAlert

Re-exports [IncomingAlert](../queries/ops-alerts/alerts/interfaces/IncomingAlert.md)

---

### LAST\_USED\_RESOLUTION\_MS

Re-exports [LAST_USED_RESOLUTION_MS](../queries/ops-tokens/touch-last-used/variables/LAST_USED_RESOLUTION_MS.md)

---

### listAlerts

Re-exports [listAlerts](../queries/ops-alerts/alerts/variables/listAlerts.md)

---

### ListAlertsParams

Re-exports [ListAlertsParams](../queries/ops-alerts/alerts/interfaces/ListAlertsParams.md)

---

### listBackups

Re-exports [listBackups](../queries/ops-backups/list-backups/variables/listBackups.md)

---

### listBackupsStartedBefore

Re-exports [listBackupsStartedBefore](../queries/ops-backups/list-backups-started-before/variables/listBackupsStartedBefore.md)

---

### listBoots

Re-exports [listBoots](../queries/ops-boots/list-boots/variables/listBoots.md)

---

### ListBootsParams

Re-exports [ListBootsParams](../queries/ops-boots/list-boots/interfaces/ListBootsParams.md)

---

### ListBootsResult

Re-exports [ListBootsResult](../queries/ops-boots/list-boots/type-aliases/ListBootsResult.md)

---

### listLatestSecurityScans

Re-exports [listLatestSecurityScans](../queries/ops-security-scans/list-latest-security-scans/variables/listLatestSecurityScans.md)

---

### listSecurityScanAcks

Re-exports [listSecurityScanAcks](../queries/ops-security-scans/list-security-scan-acks/variables/listSecurityScanAcks.md)

---

### listSecurityScanHistory

Re-exports [listSecurityScanHistory](../queries/ops-security-scans/list-security-scan-history/variables/listSecurityScanHistory.md)

---

### listTokens

Re-exports [listTokens](../queries/ops-tokens/list-tokens/variables/listTokens.md)

---

### ListTokensResult

Re-exports [ListTokensResult](../queries/ops-tokens/list-tokens/type-aliases/ListTokensResult.md)

---

### looksLikeOpsToken

Re-exports [looksLikeOpsToken](../tokens/functions/looksLikeOpsToken.md)

---

### markBackupsDeleted

Re-exports [markBackupsDeleted](../queries/ops-backups/mark-backups-deleted/variables/markBackupsDeleted.md)

---

### MintedOpsToken

Re-exports [MintedOpsToken](../tokens/interfaces/MintedOpsToken.md)

---

### mintOpsToken

Re-exports [mintOpsToken](../tokens/functions/mintOpsToken.md)

---

### OPS\_TOKEN\_PREFIX

Re-exports [OPS_TOKEN_PREFIX](../tokens/variables/OPS_TOKEN_PREFIX.md)

---

### pruneResolvedAlerts

Re-exports [pruneResolvedAlerts](../queries/ops-alerts/alerts/variables/pruneResolvedAlerts.md)

---

### pruneSecurityScans

Re-exports [pruneSecurityScans](../queries/ops-security-scans/prune-security-scans/variables/pruneSecurityScans.md)

---

### recordBackupVerification

Re-exports [recordBackupVerification](../queries/ops-backups/record-backup-verification/variables/recordBackupVerification.md)

---

### recordBoot

Re-exports [recordBoot](../queries/ops-boots/record-boot/variables/recordBoot.md)

---

### RecordBootParams

Re-exports [RecordBootParams](../queries/ops-boots/record-boot/type-aliases/RecordBootParams.md)

---

### RecordBootResult

Re-exports [RecordBootResult](../queries/ops-boots/record-boot/type-aliases/RecordBootResult.md)

---

### recordDependencyCheck

Re-exports [recordDependencyCheck](../queries/ops-dependency-checks/dependency-checks/variables/recordDependencyCheck.md)

---

### recordSecurityScan

Re-exports [recordSecurityScan](../queries/ops-security-scans/record-security-scan/variables/recordSecurityScan.md)

---

### RecordSecurityScanParams

Re-exports [RecordSecurityScanParams](../queries/ops-security-scans/record-security-scan/type-aliases/RecordSecurityScanParams.md)

---

### releaseNotification

Re-exports [releaseNotification](../queries/ops-notifier/notifier-state/variables/releaseNotification.md)

---

### removeSecurityScan

Re-exports [removeSecurityScan](../queries/ops-security-scans/remove-security-scan/variables/removeSecurityScan.md)

---

### removeSecurityScanAck

Re-exports [removeSecurityScanAck](../queries/ops-security-scans/remove-security-scan-ack/variables/removeSecurityScanAck.md)

---

### resolveAlert

Re-exports [resolveAlert](../queries/ops-alerts/alerts/variables/resolveAlert.md)

---

### ResolveAlertResult

Re-exports [ResolveAlertResult](../queries/ops-alerts/alerts/type-aliases/ResolveAlertResult.md)

---

### revokeGraphKey

Re-exports [revokeGraphKey](../queries/ops-graph-keys/graph-keys/variables/revokeGraphKey.md)

---

### revokeToken

Re-exports [revokeToken](../queries/ops-tokens/revoke-token/variables/revokeToken.md)

---

### RevokeTokenResult

Re-exports [RevokeTokenResult](../queries/ops-tokens/revoke-token/type-aliases/RevokeTokenResult.md)

---

### touchLastUsed

Re-exports [touchLastUsed](../queries/ops-tokens/touch-last-used/variables/touchLastUsed.md)

---

### TouchLastUsedResult

Re-exports [TouchLastUsedResult](../queries/ops-tokens/touch-last-used/type-aliases/TouchLastUsedResult.md)

---

### upsertAlerts

Re-exports [upsertAlerts](../queries/ops-alerts/alerts/variables/upsertAlerts.md)
