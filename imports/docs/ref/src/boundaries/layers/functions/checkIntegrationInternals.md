[**@saflib/imports**](../../../../index.md)

---

# Function: checkIntegrationInternals()

> **checkIntegrationInternals**(`pkg`, `packageRelativeFile`, `target`): [`LayerFinding`](../interfaces/LayerFinding.md) \| `undefined`

Client code in an integration package importing the database or `state/`.

## Parameters

| Parameter             | Type                                                                              |
| --------------------- | --------------------------------------------------------------------------------- |
| `pkg`                 | [`LayerPackage`](../interfaces/LayerPackage.md)                                   |
| `packageRelativeFile` | `string`                                                                          |
| `target`              | \{ `packageKind?`: `string`; `packageName?`: `string`; `stateFile?`: `string`; \} |
| `target.packageKind?` | `string`                                                                          |
| `target.packageName?` | `string`                                                                          |
| `target.stateFile?`   | `string`                                                                          |

## Returns

[`LayerFinding`](../interfaces/LayerFinding.md) \| `undefined`
