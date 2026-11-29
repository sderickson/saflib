[**@saflib/ops-http**](../../index.md)

---

# Function: runNotifierOnce()

> **runNotifierOnce**(`options`, `now?`): `Promise`\<`"nothing"` \| `"sent"` \| `"rate_limited"` \| `"daily_cap"` \| `"raced"` \| `"failed"`\>

One notifier pass: if there are new events since the cursor and a send is
allowed (rate limit, daily cap, no other process sending), send one
batched notification. Returns what happened, for tests and logs.

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `options` | [`OpsNotifierOptions`](../interfaces/OpsNotifierOptions.md) |
| `now?`    | `Date`                                                      |

## Returns

`Promise`\<`"nothing"` \| `"sent"` \| `"rate_limited"` \| `"daily_cap"` \| `"raced"` \| `"failed"`\>
