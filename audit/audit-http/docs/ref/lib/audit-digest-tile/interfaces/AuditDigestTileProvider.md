[**@saflib/audit-http**](../../../index.md)

---

# Interface: AuditDigestTileProvider

Same shape as `@saflib/ops-http`'s `DigestTileProvider`.

## Properties

### key

> **key**: `string`

---

### label

> **label**: `string`

---

### tiles

> **tiles**: (`ctx`) => `Promise`\<\{ `detail`: `string`; `group`: `"system"`; `key`: `string`; `label`: `string`; `tone`: `"ok"` \| `"warn"` \| `"bad"`; `value`: `string`; \}\>

#### Parameters

| Parameter   | Type                   |
| ----------- | ---------------------- |
| `ctx`       | \{ `since`: `Date`; \} |
| `ctx.since` | `Date`                 |

#### Returns

`Promise`\<\{ `detail`: `string`; `group`: `"system"`; `key`: `string`; `label`: `string`; `tone`: `"ok"` \| `"warn"` \| `"bad"`; `value`: `string`; \}\>
