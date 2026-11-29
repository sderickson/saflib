[**@saflib/express**](../../../../index.md)

---

# Function: createRouteTestApp()

> **createRouteTestApp**(`options`): `Express`

An app that mounts only the routers a test passes, behind the same shell as
production ([createProductHttpApp](../../../../@saflib/express/functions/createProductHttpApp.md)), so a feature http package tests
itself without the rest of the product. Products wrap this with their
service context (`runInContext`) and security resolvers.

## Parameters

| Parameter | Type                                                          |
| --------- | ------------------------------------------------------------- |
| `options` | [`RouteTestAppOptions`](../interfaces/RouteTestAppOptions.md) |

## Returns

`Express`
