[**@saflib/base-account-spa**](../../../../index.md)

---

# Function: emailFromSearch()

> **emailFromSearch**(`search`): `string`

Read `email` from a raw query string. Unlike `URLSearchParams` / Vue
`route.query`, bare `+` is kept as `+` (plus-addressing), not turned into a
space — form-encoding would otherwise break `user+tag@example.com`.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `search`  | `string` |

## Returns

`string`
