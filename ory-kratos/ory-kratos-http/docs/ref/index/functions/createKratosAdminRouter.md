[**@saflib/ory-kratos-http**](../../index.md)

---

# Function: createKratosAdminRouter()

> **createKratosAdminRouter**(`options?`): `Router`

Site-admin identity routes, mounted on the product's API (every group in
`routers.ts`):

- `POST /admin/identities/lookup`: ids → names and emails, for display.
- `GET /admin/identities`: list and search, for the Users page.
- `GET /admin/identities/{id}`: one person, with second factors.

## Parameters

| Parameter  | Type                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| `options?` | [`KratosAdminRouterOptions`](../interfaces/KratosAdminRouterOptions.md) |

## Returns

`Router`
