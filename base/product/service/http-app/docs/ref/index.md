**@saflib/base-http-app**

---

# @saflib/base-http-app

## Type Aliases

| Type Alias                                                         | Description                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| [BaseHttpAppLease](type-aliases/BaseHttpAppLease.md)               | -                                                                                 |
| [BuildBaseHttpAppOptions](type-aliases/BuildBaseHttpAppOptions.md) | -                                                                                 |
| [HttpRouterMount](type-aliases/HttpRouterMount.md)                 | A feature's router, mounted as-is (each route carries its own scoped middleware). |

## Functions

| Function                                          | Description                                                                                                                                                              |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [buildBaseHttpApp](functions/buildBaseHttpApp.md) | The base service's HTTP app: createProductHttpApp with the base service context, audit recorder, and the platform routers (audit, jobs, cron) after the feature routers. |
