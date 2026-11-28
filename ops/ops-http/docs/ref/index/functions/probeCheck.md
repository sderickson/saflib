[**@saflib/ops-http**](../../index.md)

---

# Function: probeCheck()

> **probeCheck**(`name`, `probe`): [`HealthCheck`](../interfaces/HealthCheck.md)

Wrap a boolean-ish probe (e.g. `SELECT 1` against a database) as a check.
The probe throwing or returning `false` reports `fail`.

## Parameters

| Parameter | Type                                   |
| --------- | -------------------------------------- |
| `name`    | `string`                               |
| `probe`   | () => `Promise`\<`boolean` \| `void`\> |

## Returns

[`HealthCheck`](../interfaces/HealthCheck.md)
