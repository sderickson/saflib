[**@saflib/ops-http**](../../index.md)

---

# Function: readManifest()

> **readManifest**(`lockfilePath?`): \{ `lockfileHash`: `string`; `nodeVersion`: `string`; `osPackages`: `OsPackage`[]; `osRelease`: [`OsRelease`](../interfaces/OsRelease.md) \| `null`; `packages`: `InstalledPackage`[]; \} \| `undefined`

The image's manifest, or undefined when there's no lockfile (dev, tests).

## Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `lockfilePath?` | `string` |

## Returns

\{ `lockfileHash`: `string`; `nodeVersion`: `string`; `osPackages`: `OsPackage`[]; `osRelease`: [`OsRelease`](../interfaces/OsRelease.md) \| `null`; `packages`: `InstalledPackage`[]; \} \| `undefined`
