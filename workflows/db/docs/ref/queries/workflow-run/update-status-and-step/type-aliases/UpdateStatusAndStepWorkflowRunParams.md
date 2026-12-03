[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: UpdateStatusAndStepWorkflowRunParams

> **UpdateStatusAndStepWorkflowRunParams** = `object`

## Properties

### completion\_hash?

> `optional` **completion\_hash?**: `string` \| `null`

Set only on the transition to `done` — see the column's own doc comment.

---

### current\_step\_index

> **current\_step\_index**: `number`

---

### id

> **id**: _typeof_ `workflowRunTable.$inferSelect`\[`"id"`\]

---

### now

> **now**: `Date`

---

### status

> **status**: [`WorkflowRunStatus`](../../../../index/type-aliases/WorkflowRunStatus.md)
