[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-notifier/notifier-state

## Interfaces

| Interface                                                        | Description |
| ---------------------------------------------------------------- | ----------- |
| [ClaimNotificationParams](interfaces/ClaimNotificationParams.md) | -           |

## Type Aliases

| Type Alias                                                         | Description |
| ------------------------------------------------------------------ | ----------- |
| [ClaimNotificationResult](type-aliases/ClaimNotificationResult.md) | -           |

## Variables

| Variable                                                | Description                                                                                                                                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [claimNotification](variables/claimNotification.md)     | Claim the right to send one notification covering (expectedCursor, now]. Moves the cursor to `now` and counts the send. Compare-and-swap on the cursor, so only one process (e.g. one blue-green color) wins. |
| [getNotifierState](variables/getNotifierState.md)       | The channel's state, created with the cursor at `now` on first use (so a new channel doesn't notify about history).                                                                                           |
| [releaseNotification](variables/releaseNotification.md) | Undo a claim whose send failed: put the cursor back so those events go out next time. Keeps `last_sent_at`, so a failing provider isn't hammered.                                                             |
