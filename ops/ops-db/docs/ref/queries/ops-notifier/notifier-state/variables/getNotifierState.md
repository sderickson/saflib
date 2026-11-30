[**@saflib/ops-db**](../../../../index.md)

---

# Variable: getNotifierState

> `const` **getNotifierState**: (`dbKey`, `channel`, `now`) => `Promise`\<`ReturnsError`\<[`OpsNotifierState`](../../../../index/interfaces/OpsNotifierState.md), `never`\>\>

The channel's state, created with the cursor at `now` on first use (so a
new channel doesn't notify about history).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `channel` | `string` |
| `now?`    | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<[`OpsNotifierState`](../../../../index/interfaces/OpsNotifierState.md), `never`\>\>
