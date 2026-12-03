[**@saflib/analytics-http**](../index.md)

---

# Function: createProductEventsRouter()

> **createProductEventsRouter**(`options?`): `Router`

`POST /product-events`: browser product events, recorded like server-side
ones (logs DB, Prometheus counter, the analytics vendor). Mounts every
group in `routers.ts` with this router's settings in context.

## Parameters

| Parameter  | Type                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| `options?` | [`ProductEventsRouterOptions`](../interfaces/ProductEventsRouterOptions.md) |

## Returns

`Router`
