[**@saflib/new-workflows**](../../index.md)

---

# Interface: StepTreeNode

## Properties

### children?

> `optional` **children?**: `StepTreeNode`[]

---

### index

> **index**: `number`

---

### isCurrent

> **isCurrent**: `boolean`

True when this node is on the active breadcrumb (current step at some nesting level).

---

### kind

> **kind**: `string`

---

### label?

> `optional` **label?**: `string`

---

### path

> **path**: `string`

Slash-separated path from the root, e.g. `"2/4"`.

---

### runId?

> `optional` **runId?**: `string`

Run that owns this step, when one exists. Nested children under a
`call-workflow` that hasn't been entered yet have no run — go-to into
those paths fails until the parent step has created the child.
