[**@saflib/new-workflows-cli**](../../index.md)

---

# Function: runNewWorkflowCli()

> **runNewWorkflowCli**(`packages`, `dbKey`): `Promise`\<`void`\>

Runs the `saf-workflow` CLI (kick off, advance and inspect runs) over the
given workflow packages, with a connected db key. This package's `bin/`
supplies saflib's registry.

## Parameters

| Parameter  | Type                                                    |
| ---------- | ------------------------------------------------------- |
| `packages` | [`WorkflowPackage`](../interfaces/WorkflowPackage.md)[] |
| `dbKey`    | `symbol`                                                |

## Returns

`Promise`\<`void`\>
