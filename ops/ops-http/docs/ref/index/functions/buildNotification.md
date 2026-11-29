[**@saflib/ops-http**](../../index.md)

---

# Function: buildNotification()

> **buildNotification**(`options`, `since`): `Promise`\<[`OpsNotification`](../interfaces/OpsNotification.md) \| `null`\>

Collect events after `since` and format them; null when there are none.

## Parameters

| Parameter | Type                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| `options` | `Pick`\<[`OpsNotifierOptions`](../interfaces/OpsNotifierOptions.md), `"product"` \| `"dbKey"` \| `"issuesDbKey"`\> |
| `since`   | `Date`                                                                                                             |

## Returns

`Promise`\<[`OpsNotification`](../interfaces/OpsNotification.md) \| `null`\>
