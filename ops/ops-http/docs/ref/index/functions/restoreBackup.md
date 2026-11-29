[**@saflib/ops-http**](../../index.md)

---

# Function: restoreBackup()

> **restoreBackup**(`store`, `backup`, `options?`): `Promise`\<\{ `replaced`: `string` \| `null`; `target`: `string`; \}\>

Put a backup back in place of the live file. Run only with the app
stopped (both colors): the current file is checkpointed and moved aside
as `<file>.replaced-<time>` (kept a week), and the verified copy takes
its place. Returns where the old file went.

## Parameters

| Parameter         | Type                                       |
| ----------------- | ------------------------------------------ |
| `store`           | `ObjectStore`                              |
| `backup`          | `OpsBackup`                                |
| `options?`        | \{ `now?`: `Date`; `target?`: `string`; \} |
| `options.now?`    | `Date`                                     |
| `options.target?` | `string`                                   |

## Returns

`Promise`\<\{ `replaced`: `string` \| `null`; `target`: `string`; \}\>
