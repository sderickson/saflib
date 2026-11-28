[**@saflib/ory-kratos-vue**](../../../index.md)

---

# Function: createIdentityBatcher()

> **createIdentityBatcher**(`fetchIdentities`): (`id`) => `Promise`\<\{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string`; `id`: `string`; `name`: `string`; `org`: `string`; `role`: `string`; `state`: `string`; `verified`: `boolean`; \}\>

Collects every id asked for within one tick and fetches them together, so
a table of 50 rows makes one request, not 50. DataLoader-style.

## Parameters

| Parameter         | Type    |
| ----------------- | ------- |
| `fetchIdentities` | `Fetch` |

## Returns

(`id`) => `Promise`\<\{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string`; `id`: `string`; `name`: `string`; `org`: `string`; `role`: `string`; `state`: `string`; `verified`: `boolean`; \}\>
