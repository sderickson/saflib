[**@saflib/node-metrics-http**](../../index.md)

---

# Function: createMetricsRouter()

> **createMetricsRouter**(`mounts?`): `Router`

Development-only metrics routes: every group in `routers.ts`
(`GET /admin/metrics/snapshot`, parsed in-process Prometheus metrics).

`mounts` replaces the group list (route tests mount one).

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `mounts?` | [`GroupRouterMount`](../../routers/type-aliases/GroupRouterMount.md)[] |

## Returns

`Router`
