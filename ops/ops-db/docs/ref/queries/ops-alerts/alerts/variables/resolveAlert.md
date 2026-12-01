[**@saflib/ops-db**](../../../../index.md)

---

# Variable: resolveAlert

> `const` **resolveAlert**: (`dbKey`, `id`, `resolvedBy`, `now`) => `Promise`\<[`ResolveAlertResult`](../type-aliases/ResolveAlertResult.md)\>

Mark an alert resolved by hand, for one Alertmanager will never resolve
(e.g. its host is gone). If it is in fact still firing, the next webhook
delivery sets it firing again. Resolving an already-resolved alert
changes nothing.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `dbKey`      | `symbol` |
| `id`         | `string` |
| `resolvedBy` | `string` |
| `now?`       | `Date`   |

## Returns

`Promise`\<[`ResolveAlertResult`](../type-aliases/ResolveAlertResult.md)\>
