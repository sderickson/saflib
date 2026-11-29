[**@saflib/product-workflows**](../../index.md)

---

# Function: isSkippedStubRefLine()

> **isSkippedStubRefLine**(`line`): `boolean`

Live-host lines that still point at expansion stubs skipped by
skipSourceGlobs (paths matching **stub-name**). Dropping them keeps
package.json / tsconfig / schema barrels valid after stub packages/files
themselves are omitted.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `line`    | `string` |

## Returns

`boolean`
