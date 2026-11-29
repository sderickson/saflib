[**@saflib/ops-reporter**](../../index.md)

---

# Function: parseTrivy()

> **parseTrivy**(`json`, `options?`): [`ParsedScan`](../../findings/type-aliases/ParsedScan.md)

Parses `trivy image --format json` output into findings and a status.

## Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `json`     | `string`                                                  |
| `options?` | [`ParseTrivyOptions`](../interfaces/ParseTrivyOptions.md) |

## Returns

[`ParsedScan`](../../findings/type-aliases/ParsedScan.md)
