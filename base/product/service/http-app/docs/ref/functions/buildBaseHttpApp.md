[**@saflib/base-http-app**](../index.md)

---

# Function: buildBaseHttpApp()

> **buildBaseHttpApp**(`options`): [`BaseHttpAppLease`](../type-aliases/BaseHttpAppLease.md)

The base service's HTTP app: createProductHttpApp with the base
service context, audit recorder, and the platform routers (audit, jobs,
cron) after the feature routers.

## Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `options` | [`BuildBaseHttpAppOptions`](../type-aliases/BuildBaseHttpAppOptions.md) |

## Returns

[`BaseHttpAppLease`](../type-aliases/BaseHttpAppLease.md)
