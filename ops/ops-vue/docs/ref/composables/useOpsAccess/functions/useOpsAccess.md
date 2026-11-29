[**@saflib/ops-vue**](../../../index.md)

---

# Function: useOpsAccess()

> **useOpsAccess**(`apiSubdomain`, `enabled`): `object`

The signed-in user's admin access, from the product API (`GET /ops/access`),
for nav chrome such as an "Admin" link. Takes the API subdomain explicitly
because it runs in every SPA, not only admin. Only queries while `enabled`
(e.g. once a Kratos session exists); otherwise, and on any error, reports
no access.

## Parameters

| Parameter      | Type               |
| -------------- | ------------------ |
| `apiSubdomain` | `string`           |
| `enabled`      | `Ref`\<`boolean`\> |

## Returns

`object`

### access

> **access**: `Ref`\<`undefined`, `undefined`\> \| `Ref`\<\{ `mfa_completed`: `boolean`; `signed_in`: `boolean`; `site_admin`: `boolean`; \}, \{ `mfa_completed`: `boolean`; `signed_in`: `boolean`; `site_admin`: `boolean`; \}\>

### isSiteAdmin

> **isSiteAdmin**: `ComputedRef`\<`boolean`\>
