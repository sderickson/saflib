[**@saflib/docker**](../../index.md)

---

# Function: parseContextSources()

> **parseContextSources**(`dockerfile`): `string`[]

Context-relative source paths of every `COPY` / `ADD` that reads from the
build context (`--from` copies and heredocs are skipped). Glob sources are
widened to their non-glob directory prefix; `.` becomes `""` (the whole
context).

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `dockerfile` | `string` |

## Returns

`string`[]
