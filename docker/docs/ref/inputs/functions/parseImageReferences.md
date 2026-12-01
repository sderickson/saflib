[**@saflib/docker**](../../index.md)

---

# Function: parseImageReferences()

> **parseImageReferences**(`dockerfile`): `string`[]

Image references a Dockerfile pulls in (`FROM <image>`, `COPY --from=<image>`),
excluding references to its own named stages and `scratch`.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `dockerfile` | `string` |

## Returns

`string`[]
