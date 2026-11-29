[**@saflib/dev-site-http**](../../index.md)

---

# Function: getCheckoutStatus()

> **getCheckoutStatus**(`dbKey`, `options`): `Promise`\<`ReturnsError`\<[`CheckoutStatus`](../interfaces/CheckoutStatus.md), `GitCommandError`\>\>

Resolve HEAD and report whether that commit is already analyzed, plus packages when it is.

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `dbKey`   | `symbol`             |
| `options` | `GetCheckoutOptions` |

## Returns

`Promise`\<`ReturnsError`\<[`CheckoutStatus`](../interfaces/CheckoutStatus.md), `GitCommandError`\>\>
