[**@saflib/openapi**](../../index.md)

---

# Function: assertClosedRequestBodies()

> **assertClosedRequestBodies**(`apiSpec`): `void`

Throw if any request body has an open object with named properties (see
findOpenRequestBodies). Run by `saf-specs generate` and when the
Express OpenAPI validator is created.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `apiSpec` | `unknown` |

## Returns

`void`
