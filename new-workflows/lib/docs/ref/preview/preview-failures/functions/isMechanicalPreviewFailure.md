[**@saflib/new-workflows**](../../../index.md)

---

# Function: isMechanicalPreviewFailure()

> **isMechanicalPreviewFailure**(`entry`): `boolean`

A mechanical step that preview tried to apply and that threw — the
smoke-test signal for template/area/path problems. Shared by CLI
`preview`/`validate` and the RunView Preview pane so they agree on
what counts as a real failure.

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `entry`   | [`PreviewFailureClassifiable`](../interfaces/PreviewFailureClassifiable.md) |

## Returns

`boolean`
