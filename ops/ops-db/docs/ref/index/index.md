[**@saflib/ops-db**](../index.md)

---

# index

## Classes

| Class                                                                   | Description                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| [OpsAlertNotFoundError](classes/OpsAlertNotFoundError.md)               | No alert with that id.                                        |
| [OpsBackupAlreadyClaimedError](classes/OpsBackupAlreadyClaimedError.md) | Another process already claimed that backup (same claim key). |
| [OpsBackupNotFoundError](classes/OpsBackupNotFoundError.md)             | No backup with that id.                                       |
| [OpsDatabaseError](classes/OpsDatabaseError.md)                         | Superclass for all handled ops db errors.                     |
| [OpsTokenAlreadyRevokedError](classes/OpsTokenAlreadyRevokedError.md)   | The token exists but was already revoked.                     |
| [OpsTokenNotFoundError](classes/OpsTokenNotFoundError.md)               | No token with that id.                                        |

## Interfaces

| Interface                                                        | Description                                                                                                                                                                                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ClaimNotificationParams](interfaces/ClaimNotificationParams.md) | -                                                                                                                                                                                                                   |
| [CreateTokenParams](interfaces/CreateTokenParams.md)             | -                                                                                                                                                                                                                   |
| [IncomingAlert](interfaces/IncomingAlert.md)                     | One alert as Alertmanager's webhook (version 4) sends it.                                                                                                                                                           |
| [ListAlertsParams](interfaces/ListAlertsParams.md)               | -                                                                                                                                                                                                                   |
| [ListBootsParams](interfaces/ListBootsParams.md)                 | -                                                                                                                                                                                                                   |
| [OpsAlert](interfaces/OpsAlert.md)                               | An alert received from Alertmanager, one row per alert fingerprint (its label set). Re-firing after a resolve updates the row and clears the ack.                                                                   |
| [OpsBackup](interfaces/OpsBackup.md)                             | One backup of one database: made (VACUUM INTO), checked, compressed and uploaded to the backups store. `claim_key` makes each scheduled backup happen once even with two processes (blue/green) running.            |
| [OpsBoot](interfaces/OpsBoot.md)                                 | One process start. Rows whose build or release differs from the previous start for the same service are deploys (`new_build`); the rest are restarts.                                                               |
| [OpsDependencyCheck](interfaces/OpsDependencyCheck.md)           | One dependency check (OSV advisories, npm latest versions) of the deployed lockfile. `report` is the JSON report; the newest row is current.                                                                        |
| [OpsGraphKey](interfaces/OpsGraphKey.md)                         | HMAC keys for signed graph links (`/ops/metrics/graph.*`). The newest active key signs; any active key verifies. Created on first use, so there is no secret to deploy. Revoking a key breaks every link it signed. |
| [OpsNotifierState](interfaces/OpsNotifierState.md)               | Rate-limit and batching state for one notification channel (e.g. "email"). Events after `cursor` haven't been sent; the cursor only moves when a notification goes out, so rate-limited events roll into the next.  |
| [OpsToken](interfaces/OpsToken.md)                               | A machine credential for the ops API. Only the SHA-256 of the token is stored; the plaintext is shown once, at creation.                                                                                            |

## Type Aliases

| Type Alias                                                         | Description                                                                 |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [AckAlertResult](type-aliases/AckAlertResult.md)                   | -                                                                           |
| [ClaimNotificationResult](type-aliases/ClaimNotificationResult.md) | -                                                                           |
| [CountBootsSinceResult](type-aliases/CountBootsSinceResult.md)     | -                                                                           |
| [CreateTokenResult](type-aliases/CreateTokenResult.md)             | The stored row plus the plaintext token, which is never retrievable again.  |
| [FindActiveByHashResult](type-aliases/FindActiveByHashResult.md)   | -                                                                           |
| [ListBootsResult](type-aliases/ListBootsResult.md)                 | -                                                                           |
| [ListTokensResult](type-aliases/ListTokensResult.md)               | -                                                                           |
| [OpsBackupStatus](type-aliases/OpsBackupStatus.md)                 | -                                                                           |
| [OpsBackupTag](type-aliases/OpsBackupTag.md)                       | -                                                                           |
| [OpsTokenScope](type-aliases/OpsTokenScope.md)                     | -                                                                           |
| [RecordBootParams](type-aliases/RecordBootParams.md)               | -                                                                           |
| [RecordBootResult](type-aliases/RecordBootResult.md)               | -                                                                           |
| [ResolveAlertResult](type-aliases/ResolveAlertResult.md)           | -                                                                           |
| [RevokeTokenResult](type-aliases/RevokeTokenResult.md)             | -                                                                           |
| [TouchLastUsedResult](type-aliases/TouchLastUsedResult.md)         | `true` when the row was updated, `false` when it was recent enough already. |

## Variables

| Variable                                                           | Description                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ackAlert](variables/ackAlert.md)                                  | -                                                                                                                                                                                                                                                                                                                                                                     |
| [claimBackup](variables/claimBackup.md)                            | Claim a backup: insert a `running` row for `claimKey`. Each key is claimed once, so when two processes (blue/green) race, one gets OpsBackupAlreadyClaimedError and skips it.                                                                                                                                                                                         |
| [claimNotification](variables/claimNotification.md)                | Claim the right to send one notification covering (expectedCursor, now]. Moves the cursor to `now` and counts the send. Compare-and-swap on the cursor, so only one process (e.g. one blue-green color) wins.                                                                                                                                                         |
| [countBootsSince](variables/countBootsSince.md)                    | How many processes started since `since` (restarts and deploys).                                                                                                                                                                                                                                                                                                      |
| [createToken](variables/createToken.md)                            | Mint and store a new ops token.                                                                                                                                                                                                                                                                                                                                       |
| [failStaleBackups](variables/failStaleBackups.md)                  | Backups left `running` by a process that died mid-way: marked failed so they don't look in progress forever. Returns how many.                                                                                                                                                                                                                                        |
| [findActiveByHash](variables/findActiveByHash.md)                  | The token with this hash, if it is neither revoked nor expired.                                                                                                                                                                                                                                                                                                       |
| [findActiveGraphKey](variables/findActiveGraphKey.md)              | An active key by id, for verifying a link; undefined if unknown or revoked.                                                                                                                                                                                                                                                                                           |
| [finishBackup](variables/finishBackup.md)                          | Record how a claimed backup ended.                                                                                                                                                                                                                                                                                                                                    |
| [getBackup](variables/getBackup.md)                                | One backup by id (kept or removed by retention).                                                                                                                                                                                                                                                                                                                      |
| [getLatestDependencyCheck](variables/getLatestDependencyCheck.md)  | The newest check, if any.                                                                                                                                                                                                                                                                                                                                             |
| [getLatestPassedBackup](variables/getLatestPassedBackup.md)        | The newest kept backup of `database` that passed its checks (`ok`); undefined when there's none yet.                                                                                                                                                                                                                                                                  |
| [getNotifierState](variables/getNotifierState.md)                  | The channel's state, created with the cursor at `now` on first use (so a new channel doesn't notify about history).                                                                                                                                                                                                                                                   |
| [getOrCreateSigningKey](variables/getOrCreateSigningKey.md)        | The newest active signing key, creating one if there is none.                                                                                                                                                                                                                                                                                                         |
| [LAST\_USED\_RESOLUTION\_MS](variables/LAST_USED_RESOLUTION_MS.md) | Writes at most once per this many ms per token, to keep reads cheap.                                                                                                                                                                                                                                                                                                  |
| [listAlerts](variables/listAlerts.md)                              | -                                                                                                                                                                                                                                                                                                                                                                     |
| [listBackups](variables/listBackups.md)                            | Kept backups started since `since` (default: all), newest first, at most `limit` (default 1000).                                                                                                                                                                                                                                                                      |
| [listBackupsStartedBefore](variables/listBackupsStartedBefore.md)  | Kept backups started before `before` (retention candidates).                                                                                                                                                                                                                                                                                                          |
| [listBoots](variables/listBoots.md)                                | Boots newest first.                                                                                                                                                                                                                                                                                                                                                   |
| [listTokens](variables/listTokens.md)                              | Every token, newest first, including revoked and expired ones.                                                                                                                                                                                                                                                                                                        |
| [markBackupsDeleted](variables/markBackupsDeleted.md)              | Mark backups as removed by retention (their stored objects deleted). Returns how many were marked.                                                                                                                                                                                                                                                                    |
| [opsBackupStatuses](variables/opsBackupStatuses.md)                | -                                                                                                                                                                                                                                                                                                                                                                     |
| [opsBackupTags](variables/opsBackupTags.md)                        | -                                                                                                                                                                                                                                                                                                                                                                     |
| [opsDb](variables/opsDb.md)                                        | For managing connections to the ops database.                                                                                                                                                                                                                                                                                                                         |
| [opsTokenScopes](variables/opsTokenScopes.md)                      | `ops:read`: every GET. `ops:triage`: issue status changes and alert acks. `ops:alerts-ingest`: only posting alerts (Alertmanager's webhook token). `ops:exchange`: trade this token for a short-lived one (never granted to the exchanged token itself). `ops:query`: read-only SQL over the logs DB (broader than the curated endpoints, so not part of `ops:read`). |
| [pruneResolvedAlerts](variables/pruneResolvedAlerts.md)            | Delete resolved alerts that ended before `before`.                                                                                                                                                                                                                                                                                                                    |
| [recordBackupVerification](variables/recordBackupVerification.md)  | Record a read-back of a stored backup: whether its hash still matched.                                                                                                                                                                                                                                                                                                |
| [recordBoot](variables/recordBoot.md)                              | Record a process start. `new_build` is true when the build or release differs from the previous start of the same service (or there is none).                                                                                                                                                                                                                         |
| [recordDependencyCheck](variables/recordDependencyCheck.md)        | Store a check and keep only the newest 30.                                                                                                                                                                                                                                                                                                                            |
| [releaseNotification](variables/releaseNotification.md)            | Undo a claim whose send failed: put the cursor back so those events go out next time. Keeps `last_sent_at`, so a failing provider isn't hammered.                                                                                                                                                                                                                     |
| [resolveAlert](variables/resolveAlert.md)                          | Mark an alert resolved by hand, for one Alertmanager will never resolve (e.g. its host is gone). If it is in fact still firing, the next webhook delivery sets it firing again. Resolving an already-resolved alert changes nothing.                                                                                                                                  |
| [revokeGraphKey](variables/revokeGraphKey.md)                      | Revoke a key: every link it signed stops rendering.                                                                                                                                                                                                                                                                                                                   |
| [revokeToken](variables/revokeToken.md)                            | Revoke a token by id, and any still-active tokens exchanged from it. Revocation is permanent.                                                                                                                                                                                                                                                                         |
| [touchLastUsed](variables/touchLastUsed.md)                        | Record that a token was used, throttled to [LAST\_USED\_RESOLUTION\_MS](variables/LAST_USED_RESOLUTION_MS.md).                                                                                                                                                                                                                                                        |
| [upsertAlerts](variables/upsertAlerts.md)                          | Record alerts from one webhook delivery. A fingerprint seen before updates its row; if it starts firing again (new `startsAt`), the ack is cleared. A delivery always wins over a manual resolve: if Alertmanager still says firing, the alert is firing again.                                                                                                       |

## References

### hashOpsToken

Re-exports [hashOpsToken](../tokens/functions/hashOpsToken.md)

---

### looksLikeOpsToken

Re-exports [looksLikeOpsToken](../tokens/functions/looksLikeOpsToken.md)

---

### MintedOpsToken

Re-exports [MintedOpsToken](../tokens/interfaces/MintedOpsToken.md)

---

### mintOpsToken

Re-exports [mintOpsToken](../tokens/functions/mintOpsToken.md)

---

### OPS\_TOKEN\_PREFIX

Re-exports [OPS_TOKEN_PREFIX](../tokens/variables/OPS_TOKEN_PREFIX.md)
