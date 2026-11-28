[**@saflib/node**](../../index.md)

---

# Function: shutdown()

> **shutdown**(`reason?`, `options?`): `Promise`\<`void`\>

Runs every registered step (once, however often it's called), waiting up to
the timeout, then exits unless `exit: false`.

## Parameters

| Parameter  | Type                                                  | Default value |
| ---------- | ----------------------------------------------------- | ------------- |
| `reason?`  | `string`                                              | `"shutdown"`  |
| `options?` | [`ShutdownOptions`](../interfaces/ShutdownOptions.md) | `{}`          |

## Returns

`Promise`\<`void`\>
