[**@saflib/review**](../../../index.md)

---

# Function: packageEntries()

> **packageEntries**(`directory`, `json`, `files`): `object`[]

Entry files from `exports` (wildcards expanded against the package's files), else `main`, else `index.ts`.

## Parameters

| Parameter       | Type                                             |
| --------------- | ------------------------------------------------ |
| `directory`     | `string`                                         |
| `json`          | \{ `exports?`: `unknown`; `main?`: `unknown`; \} |
| `json.exports?` | `unknown`                                        |
| `json.main?`    | `unknown`                                        |
| `files`         | `ReadonlySet`\<`string`\>                        |

## Returns

`object`[]
