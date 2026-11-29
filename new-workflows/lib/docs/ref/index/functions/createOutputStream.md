[**@saflib/new-workflows**](../../index.md)

---

# Function: createOutputStream()

> **createOutputStream**(): `object`

A step's output is a pipeable Node stream (object mode) of `LogChunk`s,
not a callback the lib invokes — so a consumer (CLI, HTTP handler) can
`for await` it, `.pipe()` it, or forward it without lib knowing who's on
the other end. See spec.md's "Output streams" section.

## Returns

`object`

### end

> **end**: () => `void`

#### Returns

`void`

### stream

> **stream**: `Readable`

### write

> **write**: (`chunk`) => `void`

#### Parameters

| Parameter | Type                                    |
| --------- | --------------------------------------- |
| `chunk`   | [`LogChunk`](../interfaces/LogChunk.md) |

#### Returns

`void`
