[**@saflib/base-http-app**](../index.md)

---

# Type Alias: BuildBaseHttpAppOptions

> **BuildBaseHttpAppOptions** = `BaseServiceContextOptions` & `object`

## Type Declaration

### isPublicRoute

> **isPublicRoute**: (`req`) => `boolean`

Requests that skip the session gate. The composition root passes the
reviewed public-route list; route tests derive it from `x-public`
(`publicRouteMatcher`).

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`boolean`

### mounts

> **mounts**: [`HttpRouterMount`](HttpRouterMount.md)[]

Feature routers. The composition root (`service/monolith/http.ts`) passes
every one; route tests pass the routers they exercise.
