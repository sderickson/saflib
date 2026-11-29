[**@saflib/ory-kratos-spa**](../../index.md)

---

# Function: kratosSessionRouteRecords()

> **kratosSessionRouteRecords**(): `RouteRecordRaw`[]

Logged-in / session Kratos pages that products may mount on auth **or**
account (or omit when embedding SettingsSectionAsync instead).

Spread into `createKratosAuthRouter({ additionalRoutes })` when the auth SPA
should still expose `/settings`, `/new-settings`, and `/verify-wall`.

## Returns

`RouteRecordRaw`[]
