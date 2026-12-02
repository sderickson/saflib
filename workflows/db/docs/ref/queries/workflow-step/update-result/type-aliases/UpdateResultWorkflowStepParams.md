[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: UpdateResultWorkflowStepParams

> **UpdateResultWorkflowStepParams** = `object`

## Properties

### checkpoint\_tree?

> `optional` **checkpoint\_tree?**: `string` \| `null`

See `WorkflowStepEntity.checkpoint_tree`. Omit to leave it unchanged.

---

### commit\_hash?

> `optional` **commit\_hash?**: `string` \| `null`

See `WorkflowStepEntity.commit_hash`. Omit to leave it unchanged.

---

### error

> **error**: `string` \| `null`

---

### id

> **id**: _typeof_ `workflowStepTable.$inferSelect`\[`"id"`\]

---

### label?

> `optional` **label?**: `string` \| `null`

See `WorkflowStepEntity.label`. Omit to leave it unchanged.

---

### now

> **now**: `Date`

---

### result

> **result**: `Record`\<`string`, `unknown`\> \| `null`

---

### status

> **status**: [`WorkflowStepStatus`](../../../../index/type-aliases/WorkflowStepStatus.md)

---

### unexpected\_files?

> `optional` **unexpected\_files?**: `string`[] \| `null`

See `WorkflowStepEntity.unexpected_files`. Omit to leave it unchanged.
