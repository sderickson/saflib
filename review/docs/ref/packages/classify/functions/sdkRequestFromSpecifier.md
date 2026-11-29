[**@saflib/review**](../../../index.md)

---

# Function: sdkRequestFromSpecifier()

> **sdkRequestFromSpecifier**(`specifier`): \{ `requestStem`: `string`; `sdkPackageName`: `string`; \} \| `null`

`@scope/pkg/requests/orgs/list` → SDK package + request stem.
Returns null when the specifier is not a `requests/` subpath import.

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `specifier` | `string` |

## Returns

\{ `requestStem`: `string`; `sdkPackageName`: `string`; \} \| `null`
