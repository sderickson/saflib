[**@saflib/support-http**](../../../index.md)

---

# Interface: SupportDigestTileProvider

Same shape as `@saflib/ops-http`'s `DigestTileProvider`.

## Properties

### group

> **group**: `"customers"`

---

### key

> **key**: `string`

---

### label

> **label**: `string`

---

### tiles

> **tiles**: (`ctx`) => `Promise`\<\{ `detail`: `string`; `group`: `"customers"`; `key`: `string`; `label`: `string`; `tone`: `"ok"` \| `"todo"`; `value`: `string`; \}\>

#### Parameters

| Parameter   | Type                   |
| ----------- | ---------------------- |
| `ctx`       | \{ `since`: `Date`; \} |
| `ctx.since` | `Date`                 |

#### Returns

`Promise`\<\{ `detail`: `string`; `group`: `"customers"`; `key`: `string`; `label`: `string`; `tone`: `"ok"` \| `"todo"`; `value`: `string`; \}\>
