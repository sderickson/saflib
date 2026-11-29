[**@saflib/node-log-db**](../../index.md)

---

# Function: toFtsQuery()

> **toFtsQuery**(`q`): `string` \| `undefined`

Quote each word so user text is matched literally and can't use (or break)
FTS5 query syntax: `foo "bar` → `"foo" """bar"`.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `q`       | `string` |

## Returns

`string` \| `undefined`
