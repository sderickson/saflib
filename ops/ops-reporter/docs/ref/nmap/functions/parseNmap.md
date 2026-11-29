[**@saflib/ops-reporter**](../../index.md)

---

# Function: parseNmap()

> **parseNmap**(`xml`, `options`): [`ParsedScan`](../../findings/type-aliases/ParsedScan.md)

Parses `nmap -oX` output into findings and a status. Each open port is a
finding: `info` when allowed, `high` (and the scan fails) when not. A host
that wasn't up warns, since nothing about it was seen.

## Parameters

| Parameter | Type                                                    |
| --------- | ------------------------------------------------------- |
| `xml`     | `string`                                                |
| `options` | [`ParseNmapOptions`](../interfaces/ParseNmapOptions.md) |

## Returns

[`ParsedScan`](../../findings/type-aliases/ParsedScan.md)
