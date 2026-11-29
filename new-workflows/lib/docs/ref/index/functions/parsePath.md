[**@saflib/new-workflows**](../../index.md)

---

# Function: parsePath()

> **parsePath**(`rawPath`, `input`): [`ParsePathOutput`](../interfaces/ParsePathOutput.md)

Breaks `./[prefix/][group/]target[suffix]` into templating parts,
enforcing `requiredPrefix`/`requiredSuffix` if given.

## Parameters

| Parameter | Type                                                |
| --------- | --------------------------------------------------- |
| `rawPath` | `string`                                            |
| `input`   | [`ParsePathInput`](../interfaces/ParsePathInput.md) |

## Returns

[`ParsePathOutput`](../interfaces/ParsePathOutput.md)
