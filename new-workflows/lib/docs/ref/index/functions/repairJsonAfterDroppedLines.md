[**@saflib/new-workflows**](../../index.md)

---

# Function: repairJsonAfterDroppedLines()

> **repairJsonAfterDroppedLines**(`raw`): `string`

Repairs the two shapes a dropped line (see `isSkippedStubRefLine` in
`templating.ts`) can leave behind in JSON content: an empty `{ }` object
(a dropped multi-line `{ "path": "...__xxx__..." }` reference) and a
dangling trailing comma before `]`/`}` (the dropped line was the last
entry). Empty objects that are property values are left alone. Ported from `product/workflows/strip-stub-tsconfig-refs.ts`'s
`repairTsconfigJsonText` — that repair ran as a separate cleanup command
step _after_ product/init's copy, which only products remembering to
run it (or wire it in) benefited from. Folding it into the copy step
itself means every workflow's JSON output is valid immediately, with no
separate step required.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `raw`     | `string` |

## Returns

`string`
