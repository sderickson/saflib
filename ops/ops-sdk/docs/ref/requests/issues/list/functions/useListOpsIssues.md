[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useListOpsIssues()

> **useListOpsIssues**(`statuses`): `UseQueryReturnType`\<\{ `issues`: `object`[]; `next_cursor`: `string`; \}, `TanstackError`\>

Issues with the given statuses, most recently seen first.

## Parameters

| Parameter  | Type                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| `statuses` | `Readonly`\<`Ref`\<[`IssueStatusFilter`](../type-aliases/IssueStatusFilter.md)[]\>\> |

## Returns

`UseQueryReturnType`\<\{ `issues`: `object`[]; `next_cursor`: `string`; \}, `TanstackError`\>
