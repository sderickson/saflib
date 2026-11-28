[**@saflib/ory-kratos-http**](../../index.md)

---

# Function: fetchKratosIdentitiesByIds()

> **fetchKratosIdentitiesByIds**(`ids`): `Promise`\<\{ `identities`: `unknown`[]; `ok`: `true`; \} \| \{ `ok`: `false`; `status`: `number`; \}\>

Fetches many Kratos identities by id with the admin list endpoint
(`?ids=`), in chunks. Ids that aren't UUIDs can't be Kratos identities and
are skipped. Missing identities are simply absent from the result.

## Parameters

| Parameter | Type       |
| --------- | ---------- |
| `ids`     | `string`[] |

## Returns

`Promise`\<\{ `identities`: `unknown`[]; `ok`: `true`; \} \| \{ `ok`: `false`; `status`: `number`; \}\>
