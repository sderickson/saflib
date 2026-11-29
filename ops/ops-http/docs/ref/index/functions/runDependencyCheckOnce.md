[**@saflib/ops-http**](../../index.md)

---

# Function: runDependencyCheckOnce()

> **runDependencyCheckOnce**(`options`): `Promise`\<[`DependencyReport`](../interfaces/DependencyReport.md) \| `undefined`\>

Check the manifest unless the same lockfile was checked recently; store the
report. Returns the new report, or undefined when skipped.

## Parameters

| Parameter | Type                     |
| --------- | ------------------------ |
| `options` | `DependencyCheckOptions` |

## Returns

`Promise`\<[`DependencyReport`](../interfaces/DependencyReport.md) \| `undefined`\>
