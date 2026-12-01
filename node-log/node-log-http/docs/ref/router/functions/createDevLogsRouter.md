[**@saflib/node-log-http**](../../index.md)

---

# Function: createDevLogsRouter()

> **createDevLogsRouter**(`mounts?`): `Router`

Development-only Winston log viewer: every group in `routers.ts`
(`GET /dev/logs`, `GET /dev/logs/stream`). Gated on
`DEPLOYMENT_NAME=development` and the ring buffer being enabled.

`mounts` replaces the group list (route tests mount one).

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `mounts?` | [`GroupRouterMount`](../../routers/type-aliases/GroupRouterMount.md)[] |

## Returns

`Router`
