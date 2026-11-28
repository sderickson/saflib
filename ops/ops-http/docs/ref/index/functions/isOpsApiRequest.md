[**@saflib/ops-http**](../../index.md)

---

# Function: isOpsApiRequest()

> **isOpsApiRequest**(`req`): `boolean`

True for requests the ops API authenticates itself (`/ops/*`, by ops
token). Products pass this as `deferAuth` to `createProductHttpApp` so the
global session gate lets them through to the operation's own `security`.
Session requests to `/ops/*` (site admins, from the admin SPA) are
deferred too and checked by the operation's session alternative. Token
admin (`/admin/ops-tokens`) is NOT deferred: session only.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

## Returns

`boolean`
