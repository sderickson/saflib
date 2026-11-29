[**@saflib/new-workflows**](../../../index.md)

---

# Function: isExpectedPreviewSkip()

> **isExpectedPreviewSkip**(`entry`): `boolean`

Steps whose `applied: false` is expected — their kind just isn't
mechanically previewable (prompt/command/update/…), or `stepSkipIf`
short-circuited them — rather than a genuine failure. See
`previewRun`'s walk: `copy`/`transform-file`/`cd` only get
`applied: false` when the step itself threw (e.g. a
`validateWorkflowAreas` conflict or a missing `package.json`).

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `entry`   | [`PreviewFailureClassifiable`](../interfaces/PreviewFailureClassifiable.md) |

## Returns

`boolean`
