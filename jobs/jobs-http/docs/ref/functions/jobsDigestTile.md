[**@saflib/jobs-http**](../index.md)

---

# Function: jobsDigestTile()

> **jobsDigestTile**(`options`): [`JobsDigestTileProvider`](../interfaces/JobsDigestTileProvider.md)

Background jobs tile for the admin Overview: jobs that died (ran out of
retries) in the window, and running jobs whose heartbeat stopped longer
ago than any operation may run. Either needs action.

## Parameters

| Parameter          | Type                                                    |
| ------------------ | ------------------------------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; `now?`: () => `Date`; \} |
| `options.getDbKey` | () => `symbol`                                          |
| `options.now?`     | () => `Date`                                            |

## Returns

[`JobsDigestTileProvider`](../interfaces/JobsDigestTileProvider.md)
