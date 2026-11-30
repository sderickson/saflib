[**@saflib/ops-db**](../../../../index.md)

---

# Variable: releaseNotification

> `const` **releaseNotification**: (`dbKey`, `channel`, `cursor`) => `Promise`\<`ReturnsError`\<`boolean`, `never`\>\>

Undo a claim whose send failed: put the cursor back so those events go out
next time. Keeps `last_sent_at`, so a failing provider isn't hammered.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `channel` | `string` |
| `cursor`  | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<`boolean`, `never`\>\>
