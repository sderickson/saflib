[**@saflib/audit-db**](../../index.md)

---

# Function: canonicalizeAuditRow()

> **canonicalizeAuditRow**(`content`): `string`

Deterministic JSON: sorted keys at every object level, no whitespace, JSON numbers
(not strings), `null` preserved, arrays keep element order.

## Parameters

| Parameter | Type                                                             |
| --------- | ---------------------------------------------------------------- |
| `content` | [`AuditRowContent`](../../types/type-aliases/AuditRowContent.md) |

## Returns

`string`
