[**@saflib/jobs-db**](../../index.md)

---

# Variable: recoverStalledJob

> `const` **recoverStalledJob**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<`object`[], `never`\>\>

Recover stalled deliveries: running jobs in `ids` become `retrying` if
attempts remain, else `dead` with `terminal_reason: exhausted`.
Returns the affected rows.

If another `pending`/`retrying` row already holds the same `dedupe_key`
(partial unique index `job_dedupe_key_queued_uidx`), mark the stalled job
dead instead of colliding — common after crash/restart left both a
running delivery and a prior retry queued.

## Parameters

| Parameter | Type                      |
| --------- | ------------------------- |
| `dbKey`   | `symbol`                  |
| `params`  | `RecoverStalledJobParams` |

## Returns

`Promise`\<`ReturnsError`\<`object`[], `never`\>\>
