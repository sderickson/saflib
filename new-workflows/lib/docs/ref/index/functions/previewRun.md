[**@saflib/new-workflows**](../../index.md)

---

# Function: previewRun()

> **previewRun**(`dbKey`, `definition`, `input`, `options`): `Promise`\<[`PreviewResult`](../interfaces/PreviewResult.md)\>

Computes what a workflow (and any `call-workflow` steps it calls) would
change, as a real-but-dangling git commit built entirely via plumbing —
no working tree or real index is ever touched, and nothing is persisted.
Only `copy`/`transform-file` (file content) and `cd` (cwd bookkeeping +
package.json validation against the real repo) are actually applied;
everything else is recorded as skipped, and the walk continues to the
next step in that same list rather than aborting.
See `saflib/plans/workflow-preview.md` for the design.

## Parameters

| Parameter    | Type                                                                        |
| ------------ | --------------------------------------------------------------------------- |
| `dbKey`      | `symbol`                                                                    |
| `definition` | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\> |
| `input`      | `Record`\<`string`, `unknown`\>                                             |
| `options`    | [`PreviewRunOptions`](../interfaces/PreviewRunOptions.md)                   |

## Returns

`Promise`\<[`PreviewResult`](../interfaces/PreviewResult.md)\>
