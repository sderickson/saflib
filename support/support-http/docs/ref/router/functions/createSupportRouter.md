[**@saflib/support-http**](../../index.md)

---

# Function: createSupportRouter()

> **createSupportRouter**(`options?`): `Router`

The support routes: `/support/*` for the signed-in user's own tickets and
`/admin/support/*` for site admins answering them, and
`POST /maintenance/support-auto-close` for the daily cron job.
Other paths fall through, so mount it beside the product's other routers.

## Parameters

| Parameter  | Type                                                            |
| ---------- | --------------------------------------------------------------- |
| `options?` | [`SupportRouterOptions`](../interfaces/SupportRouterOptions.md) |

## Returns

`Router`
