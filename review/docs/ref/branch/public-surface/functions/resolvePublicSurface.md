[**@saflib/review**](../../../index.md)

---

# Function: resolvePublicSurface()

> **resolvePublicSurface**(`directory`, `json`, `files`, `factsFor`): [`PublicSurface`](../interfaces/PublicSurface.md)

## Parameters

| Parameter       | Type                                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| `directory`     | `string`                                                                           |
| `json`          | \{ `exports?`: `unknown`; `main?`: `unknown`; \}                                   |
| `json.exports?` | `unknown`                                                                          |
| `json.main?`    | `unknown`                                                                          |
| `files`         | `ReadonlySet`\<`string`\>                                                          |
| `factsFor`      | (`file`) => [`SurfaceFileFacts`](../interfaces/SurfaceFileFacts.md) \| `undefined` |

## Returns

[`PublicSurface`](../interfaces/PublicSurface.md)
