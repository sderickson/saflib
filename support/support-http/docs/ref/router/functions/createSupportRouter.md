[**@saflib/support-http**](../../index.md)

---

# Function: createSupportRouter()

> **createSupportRouter**(`options?`): `Router`

The support routes: `/support/*` for the signed-in user's own tickets and
`/admin/support/*` for site admins answering them.
Other paths fall through, so mount it beside the product's other routers.

## Parameters

| Parameter  | Type                                                            |
| ---------- | --------------------------------------------------------------- |
| `options?` | [`SupportRouterOptions`](../interfaces/SupportRouterOptions.md) |

## Returns

`Router`
