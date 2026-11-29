[**@saflib/errors-http**](../../../index.md)

---

# Function: createErrorsRouter()

> **createErrorsRouter**(): `Router`

Production error routes (always mounted):

- `POST /csp-violations` — browser CSP reports
- `POST /errors/report` — browser errors from signed-in users
- `POST /admin/test-error` — intentional server error (`session: [site-admin]`)
- `POST /maintenance/raise-test-error` — jobs chain probe (`background`)

## Returns

`Router`
