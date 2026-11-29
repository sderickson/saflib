[**@saflib/node**](../../index.md)

---

# Function: assertLogHygiene()

> **assertLogHygiene**(`rootDir`, `options?`): `void`

Fails, listing every violation, when a log call under `rootDir` logs a whole
error object or interpolates one into its message. Use
[errorLogFields](errorLogFields.md) instead, or mark a reviewed line `// log-hygiene-ok`.

## Parameters

| Parameter         | Type                       |
| ----------------- | -------------------------- |
| `rootDir`         | `string`                   |
| `options?`        | \{ `ignore?`: `RegExp`; \} |
| `options.ignore?` | `RegExp`                   |

## Returns

`void`
