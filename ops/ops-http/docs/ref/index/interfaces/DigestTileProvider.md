[**@saflib/ops-http**](../../index.md)

---

# Interface: DigestTileProvider

A product's tile(s) for the admin Overview, computed per digest. Return
null to show nothing. Throwing shows a "couldn't check" tile instead of
failing the digest.

## Properties

### group?

> `optional` **group?**: `"system"` \| `"traffic"` \| `"customers"`

---

### key

> **key**: `string`

Used for the fallback tile if `tiles` throws.

---

### label

> **label**: `string`

---

### tiles

> **tiles**: (`ctx`) => `Promise`\<\{ `always_show?`: `boolean`; `detail`: `string`; `group`: `"system"` \| `"traffic"` \| `"customers"`; `key`: `string`; `label`: `string`; `tone`: `"warn"` \| `"ok"` \| `"todo"` \| `"bad"`; `value`: `string`; \} \| `object`[] \| `null`\>

#### Parameters

| Parameter   | Type                   |
| ----------- | ---------------------- |
| `ctx`       | \{ `since`: `Date`; \} |
| `ctx.since` | `Date`                 |

#### Returns

`Promise`\<\{ `always_show?`: `boolean`; `detail`: `string`; `group`: `"system"` \| `"traffic"` \| `"customers"`; `key`: `string`; `label`: `string`; `tone`: `"warn"` \| `"ok"` \| `"todo"` \| `"bad"`; `value`: `string`; \} \| `object`[] \| `null`\>
