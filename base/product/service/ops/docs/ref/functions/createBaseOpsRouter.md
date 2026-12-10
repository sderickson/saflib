[**@saflib/base-ops**](../index.md)

---

# Function: createBaseOpsRouter()

> **createBaseOpsRouter**(`options?`): `Router`

The ops API (`/ops/*`, by ops token) and token admin (`/admin/ops-tokens`,
site admin) for the base product. Mount with the platform routers, and pass
[isOpsApiRequest](isOpsApiRequest.md) as `deferAuth` so the session gate lets ops calls
through to their own security.

## Parameters

| Parameter  | Type                         |
| ---------- | ---------------------------- |
| `options?` | `CreateBaseOpsRouterOptions` |

## Returns

`Router`
