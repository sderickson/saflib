[**@saflib/ops-http**](../../index.md)

---

# Function: runHealthChecks()

> **runHealthChecks**(`checks`): `Promise`\<\{ `checked_at`: `string`; `checks`: `object`[]; `status`: `"warn"` \| `"ok"` \| `"fail"`; \}\>

Run every check concurrently; overall status is the worst one.

## Parameters

| Parameter | Type                                            |
| --------- | ----------------------------------------------- |
| `checks`  | [`HealthCheck`](../interfaces/HealthCheck.md)[] |

## Returns

`Promise`\<\{ `checked_at`: `string`; `checks`: `object`[]; `status`: `"warn"` \| `"ok"` \| `"fail"`; \}\>
