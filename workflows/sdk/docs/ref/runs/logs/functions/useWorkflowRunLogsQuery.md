[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useWorkflowRunLogsQuery()

> **useWorkflowRunLogsQuery**(`runId`, `anchor?`): [`WorkflowRunLogsQuery`](../type-aliases/WorkflowRunLogsQuery.md)

A run's logs, newest page first: the live tip, or the window starting at
`anchor`. Older pages load with `fetchNextPage`, newer ones (after a jump)
with `fetchPreviousPage`.

## Parameters

| Parameter | Type                                                                             | Default value | Description                                                                             |
| --------- | -------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| `runId`   | `MaybeRefOrGetter`\<`string` \| `undefined`\>                                    | `undefined`   | -                                                                                       |
| `anchor?` | `MaybeRefOrGetter`\<[`LogAnchor`](../type-aliases/LogAnchor.md) \| `undefined`\> | `undefined`   | When set, the first page is the window starting at this anchor instead of the live tip. |

## Returns

[`WorkflowRunLogsQuery`](../type-aliases/WorkflowRunLogsQuery.md)
