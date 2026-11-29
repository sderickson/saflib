[**@saflib/dev-site-http**](../../../index.md)

---

# Function: acquireSlimRouteTest()

> **acquireSlimRouteTest**(`options`): [`SlimRouteTestContext`](../type-aliases/SlimRouteTestContext.md)

Builds a slim HTTP app for route tests (single router or small router group).
Call [releaseSlimRouteTest](releaseSlimRouteTest.md) in `afterAll`.

## Parameters

| Parameter        | Type                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------- |
| `options`        | \{ `mounts`: [`HttpRouterMount`](../../../http/type-aliases/HttpRouterMount.md)[]; \} |
| `options.mounts` | [`HttpRouterMount`](../../../http/type-aliases/HttpRouterMount.md)[]                  |

## Returns

[`SlimRouteTestContext`](../type-aliases/SlimRouteTestContext.md)
