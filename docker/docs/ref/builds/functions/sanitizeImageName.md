[**@saflib/docker**](../../index.md)

---

# Function: sanitizeImageName()

> **sanitizeImageName**(`raw`): `string`

A valid Docker image name derived from `raw`: lowercase, every run of
characters other than `[a-z0-9]` collapsed to one `-` (Docker rejects names
like `x-__y__` whose separators mix `-` and `_`).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `raw`     | `string` |

## Returns

`string`
