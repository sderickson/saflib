[**@saflib/jobs-db**](../../index.md)

---

# Variable: countDeadSinceJob

> `const` **countDeadSinceJob**: (`dbKey`, `since`) => `Promise`\<`ReturnsError`\<`number`, `never`\>\>

Jobs that went `dead` (exhausted retries) since `since`, by `finished_at`.
Old dead jobs linger until cleanup, so health checks count recent ones.
Diagnostics test jobs (dedupe key `[diag:…]`) fail on purpose and don't
count.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `since`   | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<`number`, `never`\>\>
