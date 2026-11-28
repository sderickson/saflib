[**@saflib/ops-vue**](../../index.md)

---

# Function: configureOpsVue()

> **configureOpsVue**(`options`): `void`

Point the ops pages at the product's API host. Defaults to `api`
(`api.<domain>`); products whose API lives elsewhere (e.g. the hub, at
`hub.<domain>`) call this once at startup, before any page renders.

## Parameters

| Parameter              | Type                            |
| ---------------------- | ------------------------------- |
| `options`              | \{ `apiSubdomain`: `string`; \} |
| `options.apiSubdomain` | `string`                        |

## Returns

`void`
