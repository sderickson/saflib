[**@saflib/express**](../../../index.md)

---

# Interface: CreateProductHttpAppOptions

## Properties

### afterAuth?

> `optional` **afterAuth?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

After the auth gate, before feature routers (audit recorder, consent, change events).

---

### beforeGlobal?

> `optional` **beforeGlobal?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

Before the global middleware (e.g. a body parser that keeps the raw bytes).

---

### beforeIdentity?

> `optional` **beforeIdentity?**: `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>[]

After the service context, before identity is resolved (e.g. header injection for internal calls).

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

---

### globalMiddleware?

> `optional` **globalMiddleware?**: [`GlobalMiddlewareOptions`](GlobalMiddlewareOptions.md)

Options for [createGlobalMiddleware](../functions/createGlobalMiddleware.md).

---

### isPublicRoute

> **isPublicRoute**: (`req`) => `boolean`

Requests that skip the global session gate, so their operation's own
`security` (or `x-public`) decides. Keep in sync with the reverse proxy's
public routes.

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`boolean`

---

### mounts

> **mounts**: [`HttpRouterMount`](../type-aliases/HttpRouterMount.md)[]

Feature routers, in mount order. The composition root passes every one; route tests pass a few.

---

### platformRouters?

> `optional` **platformRouters?**: (`Router` \| `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>)[]

After feature routers (audit, jobs, cron, OAuth). A catch-all 404 router belongs last.

---

### publicRouters?

> `optional` **publicRouters?**: (`Router` \| `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>)[]

Mounted before the auth gate: error reporting and, in development, observability routes.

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
