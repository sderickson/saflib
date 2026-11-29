[**@saflib/express**](../../../../index.md)

---

# Interface: RouteTestAppOptions

## Extends

- `Partial`\<`Omit`\<[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md), `"mounts"`\>\>

## Properties

### afterAuth?

> `optional` **afterAuth?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

After the auth gate, before feature routers (audit recorder, consent, change events).

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`afterAuth`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#afterauth)

---

### beforeGlobal?

> `optional` **beforeGlobal?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

Before the global middleware (e.g. a body parser that keeps the raw bytes).

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`beforeGlobal`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#beforeglobal)

---

### beforeIdentity?

> `optional` **beforeIdentity?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

After the service context, before identity is resolved (e.g. header injection for internal calls).

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`beforeIdentity`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#beforeidentity)

---

### deferAuth?

> `optional` **deferAuth?**: (`req`) => `boolean`

Requests whose auth is decided later in the scoped middleware rather than
by the global gate (e.g. internal calls carrying an identity assertion).

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`boolean`

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`deferAuth`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#deferauth)

---

### globalMiddleware?

> `optional` **globalMiddleware?**: [`GlobalMiddlewareOptions`](../../../../@saflib/express/interfaces/GlobalMiddlewareOptions.md)

Options for [createGlobalMiddleware](../../../../@saflib/express/functions/createGlobalMiddleware.md).

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`globalMiddleware`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#globalmiddleware)

---

### isPublicRoute?

> `optional` **isPublicRoute?**: (`req`) => `boolean`

Requests that skip the global session gate, so their operation's own
`security` (or `x-public`) decides. Keep in sync with the reverse proxy's
public routes.

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`boolean`

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`isPublicRoute`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#ispublicroute)

---

### platformRouters?

> `optional` **platformRouters?**: (`Router` \| `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>)[]

After feature routers (audit, jobs, cron, OAuth). A catch-all 404 router belongs last.

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`platformRouters`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#platformrouters)

---

### publicRouters?

> `optional` **publicRouters?**: (`Router` \| `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>)[]

Mounted before the auth gate: error reporting and, in development, observability routes.

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`publicRouters`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#publicrouters)

---

### routers

> **routers**: (() => `Router`)[]

The routers under test; nothing else from the product is mounted.

#### Returns

`Router`

---

### runInContext?

> `optional` **runInContext?**: (`next`) => `void`

Runs each request inside the product's service context (AsyncLocalStorage).

#### Parameters

| Parameter | Type         |
| --------- | ------------ |
| `next`    | () => `void` |

#### Returns

`void`

#### Inherited from

[`CreateProductHttpAppOptions`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md).[`runInContext`](../../../../@saflib/express/interfaces/CreateProductHttpAppOptions.md#runincontext)
