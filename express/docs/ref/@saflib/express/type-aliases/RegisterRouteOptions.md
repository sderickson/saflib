[**@saflib/express**](../../../index.md)

---

# Type Alias: RegisterRouteOptions

> **RegisterRouteOptions** = `Omit`\<[`ScopedMiddlewareOptions`](../interfaces/ScopedMiddlewareOptions.md), `"apiSpec"` \| `"securityResolvers"`\> & `object`

## Type Declaration

### after?

> `optional` **after?**: `Handler`[]

Middleware after validation + security, before the handler.

### before?

> `optional` **before?**: `Handler`[]

Route-level middleware that must run before validation (e.g. copying a
path param into a header). Has access to `req.params`, not `req.openapi`.
