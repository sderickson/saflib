[**@saflib/ory-kratos-http**](../../index.md)

---

# Type Alias: ResolveProfiles

> **ResolveProfiles** = (`ids`) => `Promise`\<`Record`\<`string`, [`IdentityProfile`](../interfaces/IdentityProfile.md) \| `undefined`\>\>

Profiles for identity ids. Kratos traits only hold the email, so the
product supplies names (and org/role, if it has them).

## Parameters

| Parameter | Type       |
| --------- | ---------- |
| `ids`     | `string`[] |

## Returns

`Promise`\<`Record`\<`string`, [`IdentityProfile`](../interfaces/IdentityProfile.md) \| `undefined`\>\>
