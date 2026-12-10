[**@saflib/workflows**](../../index.md)

---

# Function: siblingSpecDir()

> **siblingSpecDir**(`packageDir`): `string` \| `null`

The spec package beside a handler or SDK package: `<feature>-http` or
`<feature>-sdk` → `<feature>-spec`, and `service/http` or `service/sdk` →
`service/spec`. Null when there's none.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `packageDir` | `string` |

## Returns

`string` \| `null`
