[**@saflib/new-workflows**](../../index.md)

---

# Interface: PreviewStepEntry

## Properties

### applied

> **applied**: `boolean`

---

### files?

> `optional` **files?**: [`PreviewFileChange`](PreviewFileChange.md)[]

Only set for applied `copy`/`transform-file` steps — the files it wrote.

---

### kind

> **kind**: `string`

---

### reason?

> `optional` **reason?**: `string`

Why a step wasn't applied — either its kind isn't previewable, or it threw.

---

### stepIndex

> **stepIndex**: `number`

---

### workflowId

> **workflowId**: `string`

Which workflow this step belongs to — the root, or a nested `call-workflow` target.
