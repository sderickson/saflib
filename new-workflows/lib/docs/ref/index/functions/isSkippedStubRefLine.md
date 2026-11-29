[**@saflib/new-workflows**](../../index.md)

---

# Function: isSkippedStubRefLine()

> **isSkippedStubRefLine**(`line`): `boolean`

True for a line that only _references_ a skipped expansion stub (a
`__xxx__`-named package/path excluded from a bulk copy via
`skipSourceGlobs`, e.g. `service/integrations/__integration-name__/`) —
a package.json dependency entry, a tsconfig project reference, or a
JS/TS import/export `from` a stub module. These can never be resolved by
the copying workflow's own context (the placeholder belongs to a
_different_, not-yet-run workflow, e.g. `integrations/init`), so
`makeLineReplace` drops the whole line instead of throwing — ported from
the old engine's `product/workflows/init.ts`-local `isSkippedStubRefLine`,
promoted here (and into the old engine's own shared `templating.ts`) so
every workflow gets the same protection, not just product/init.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `line`    | `string` |

## Returns

`boolean`
