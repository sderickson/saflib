[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: ListByRunWorkflowLogResult

> **ListByRunWorkflowLogResult** = `object`

## Properties

### has\_more

> **has\_more**: `boolean`

True when another older page may exist before the oldest row returned.

---

### has\_more\_newer

> **has\_more\_newer**: `boolean`

True when another newer page may exist after the newest row returned.

---

### logs

> **logs**: [`WorkflowLogRow`](WorkflowLogRow.md)[]

Newest first.
