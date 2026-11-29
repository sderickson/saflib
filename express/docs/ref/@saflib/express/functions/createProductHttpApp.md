[**@saflib/express**](../../../index.md)

---

# Function: createProductHttpApp()

> **createProductHttpApp**(`options`): `Express`

The HTTP app shell every SAF product shares. Order:

1. `beforeGlobal`, global middleware (helmet, CSRF token, logging, body parsing), `trust proxy`;
2. the service context (`runInContext`), `beforeIdentity`, identity resolution;
3. `publicRouters`;
4. the auth gate (skipped for `isPublicRoute` / `deferAuth` requests);
5. `afterAuth`, feature `mounts`, `platformRouters`;
6. the error handlers.

A product's `http-app` package supplies these; its composition root supplies the mounts.

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `options` | [`CreateProductHttpAppOptions`](../interfaces/CreateProductHttpAppOptions.md) |

## Returns

`Express`
