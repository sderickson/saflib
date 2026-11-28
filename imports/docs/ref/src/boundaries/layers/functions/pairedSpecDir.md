[**@saflib/imports**](../../../../index.md)

---

# Function: pairedSpecDir()

> **pairedSpecDir**(`packageDir`): `string` \| `undefined`

The spec directory an http or sdk package serves: `<dir>/<prefix>http` and
`<dir>/<prefix>sdk` pair with `<dir>/<prefix>spec`. Undefined when the
directory name doesn't end in `http` or `sdk`.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `packageDir` | `string` |

## Returns

`string` \| `undefined`
