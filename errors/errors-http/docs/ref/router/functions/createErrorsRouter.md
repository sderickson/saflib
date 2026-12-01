[**@saflib/errors-http**](../../index.md)

---

# Function: createErrorsRouter()

> **createErrorsRouter**(`mounts?`): `Router`

Production error routes (always mounted): every group in `routers.ts`.

- `POST /csp-violations`: browser CSP reports
- `POST /errors/report`: browser errors from signed-in users
- `POST /admin/test-error`: intentional server error (`session: [site-admin]`)
- `POST /maintenance/raise-test-error`: jobs chain probe (`background`)

`mounts` replaces the group list (route tests mount one).

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `mounts?` | [`GroupRouterMount`](../../routers/type-aliases/GroupRouterMount.md)[] |

## Returns

`Router`
