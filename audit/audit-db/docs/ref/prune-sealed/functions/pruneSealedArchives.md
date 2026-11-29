[**@saflib/audit-db**](../../index.md)

---

# Function: pruneSealedArchives()

> **pruneSealedArchives**(`sealedDir`, `retentionDays`): `Promise`\<\{ `deleted`: `number`; `kept`: `number`; \}\>

Deletes sealed archive files older than `retentionDays` from `sealedDir`.

## Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `sealedDir`     | `string` |
| `retentionDays` | `number` |

## Returns

`Promise`\<\{ `deleted`: `number`; `kept`: `number`; \}\>
