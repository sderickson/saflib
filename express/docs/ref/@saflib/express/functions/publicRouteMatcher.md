[**@saflib/express**](../../../index.md)

---

# Function: publicRouteMatcher()

> **publicRouteMatcher**(`specs`): (`req`) => `boolean`

Matches requests for operations marked `x-public: true` in the given specs,
for [createProductHttpApp](createProductHttpApp.md)'s `isPublicRoute`. `HEAD` follows `GET`,
and `OPTIONS` follows any public method on the path (CORS preflight).

## Parameters

| Parameter | Type                |
| --------- | ------------------- |
| `specs`   | `OpenApiDocument`[] |

## Returns

(`req`) => `boolean`
