[**@saflib/docker**](../../index.md)

---

# Function: osPatchValue()

> **osPatchValue**(`now`, `stamp?`): `string`

The value passed as [OS\_PATCH\_ARG](../variables/OS_PATCH_ARG.md): the ISO week, plus the stamp's
time when `stamp` (from [OS\_PATCH\_STAMP\_FILE](../variables/OS_PATCH_STAMP_FILE.md)) falls in that week and
isn't in the future (`2026-W51+2026-12-19T16:20Z`). It only ever moves
forward, so a build never reuses an older, cached upgrade layer: a stamp
from an earlier week is ignored, the plain week being newer.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `now`     | `Date`   |
| `stamp?`  | `string` |

## Returns

`string`
