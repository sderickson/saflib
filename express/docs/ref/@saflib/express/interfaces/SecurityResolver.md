[**@saflib/express**](../../../index.md)

---

# Interface: SecurityResolver

Enforces one OpenAPI security scheme. `middleware` receives the scopes the
operation requires and returns ordinary Express middleware, which may reject
the request or attach context (e.g. `res.locals`, AsyncLocalStorage) before
calling `next()`. Middleware rather than an async predicate so that context
entered with `enterWith` survives into the handler.

## Properties

### applies?

> `optional` **applies?**: (`req`) => `boolean`

For standalone schemes: whether this request carries the scheme's
credential (e.g. an `Authorization: Bearer` header). Required to offer the
scheme as an alternative to `session` (OpenAPI OR): a request it applies
to is authenticated by it alone; any other request takes the session
path. Must only inspect the request, not validate the credential.

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`boolean`

---

### middleware

> **middleware**: (`scopes`) => `Handler`[]

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `scopes`  | `string`[] |

#### Returns

`Handler`[]

---

### scopes

> **scopes**: readonly `string`[]

Every scope this scheme understands; unknown scopes fail at mount time.

---

### standalone?

> `optional` **standalone?**: `boolean`

The scheme authenticates the caller on its own, without a user session
(a machine credential such as an ops bearer token). A standalone scheme
must be the only scheme in its requirement; every other requirement must
include `session`. Operations secured only by standalone schemes skip
CSRF, since no cookie authenticates them.
