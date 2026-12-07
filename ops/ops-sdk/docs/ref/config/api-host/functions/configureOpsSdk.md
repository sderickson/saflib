[**@saflib/ops-sdk**](../../../index.md)

---

# Function: configureOpsSdk()

> **configureOpsSdk**(`options`): `void`

Point the ops hooks at the product's API host. Defaults to `api`
(`api.<domain>`); products whose API lives elsewhere (e.g. at
`hub.<domain>`) call this once at startup, before any page renders.

## Parameters

| Parameter              | Type                            |
| ---------------------- | ------------------------------- |
| `options`              | \{ `apiSubdomain`: `string`; \} |
| `options.apiSubdomain` | `string`                        |

## Returns

`void`
