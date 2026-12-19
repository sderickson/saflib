[**@saflib/docker**](../../index.md)

---

# Function: imageInputHashes()

> **imageInputHashes**(`options`): [`ImageInputHash`](../interfaces/ImageInputHash.md)[]

The input hash each selected image would be built under, for each of
`platform`'s platforms (explicit ones, e.g. `amd64,arm64`): what its
`dev.saflib.input-hash` label says once built. Builds nothing and looks
nothing up, so it's quick; generates the Dockerfiles first, as a build does.

## Parameters

| Parameter | Type                        |
| --------- | --------------------------- |
| `options` | `BuildSelection` & `object` |

## Returns

[`ImageInputHash`](../interfaces/ImageInputHash.md)[]
