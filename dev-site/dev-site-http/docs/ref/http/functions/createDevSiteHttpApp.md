[**@saflib/dev-site-http**](../../index.md)

---

# Function: createDevSiteHttpApp()

> **createDevSiteHttpApp**(`options?`): [`DevSiteHttpAppLease`](../type-aliases/DevSiteHttpAppLease.md)

Creates the HTTP server for the dev-site service.

Route handler tests should mount a **group router** via acquireRouterSlimRouteTest
in `testing/slim-route-test.ts`, not this factory with the default mount list.

## Parameters

| Parameter  | Type                                                                            |
| ---------- | ------------------------------------------------------------------------------- |
| `options?` | [`CreateDevSiteHttpAppOptions`](../type-aliases/CreateDevSiteHttpAppOptions.md) |

## Returns

[`DevSiteHttpAppLease`](../type-aliases/DevSiteHttpAppLease.md)
