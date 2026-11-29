[**@saflib/ops-reporter**](../../index.md)

---

# Function: toParsedScan()

> **toParsedScan**(`status`, `findings`): [`ParsedScan`](../type-aliases/ParsedScan.md)

Builds a parsed scan from all of a tool's findings: counts them all, then
keeps the worst `MAX_FINDINGS` (stable within a severity).

## Parameters

| Parameter  | Type                             |
| ---------- | -------------------------------- |
| `status`   | `"pass"` \| `"warn"` \| `"fail"` |
| `findings` | `object`[]                       |

## Returns

[`ParsedScan`](../type-aliases/ParsedScan.md)
