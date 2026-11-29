[**@saflib/ops-db**](../../index.md)

---

# Variable: getLatestPassedBackup

> `const` **getLatestPassedBackup**: (`dbKey`, `database`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md) \| `undefined`, `never`\>\>

The newest kept backup of `database` that passed its checks (`ok`); undefined when there's none yet.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `database` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md) \| `undefined`, `never`\>\>
