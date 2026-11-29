[**@saflib/express**](../../../index.md)

---

# src/test/route-test-app

## Interfaces

| Interface                                                | Description |
| -------------------------------------------------------- | ----------- |
| [RouteTestAppOptions](interfaces/RouteTestAppOptions.md) | -           |

## Functions

| Function                                              | Description                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createRouteTestApp](functions/createRouteTestApp.md) | An app that mounts only the routers a test passes, behind the same shell as production ([createProductHttpApp](../../../@saflib/express/functions/createProductHttpApp.md)), so a feature http package tests itself without the rest of the product. Products wrap this with their service context (`runInContext`) and security resolvers. |
