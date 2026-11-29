[**@saflib/ory-kratos-spa**](../../index.md)

---

# Variable: createKratosAuthRouter

> `const` **createKratosAuthRouter**: (`options?`) => `_RouterClassic`

Logged-out Kratos browser flows for the auth SPA, plus logout as the
session-exit route on the auth subdomain.

Does **not** mount settings or verify-wall. Embed settings via
`@saflib/ory-kratos-spa/settings` on account (or another SPA), or spread
kratosSessionRouteRecords into `additionalRoutes` when those pages
should live on auth.

## Parameters

| Parameter  | Type                                                                              |
| ---------- | --------------------------------------------------------------------------------- |
| `options?` | [`CreateKratosAuthRouterOptions`](../interfaces/CreateKratosAuthRouterOptions.md) |

## Returns

`_RouterClassic`
