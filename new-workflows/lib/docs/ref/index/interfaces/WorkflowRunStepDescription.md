[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowRunStepDescription

## Properties

### index

> **index**: `number`

---

### kind

> **kind**: `string`

---

### label?

> `optional` **label?**: `string`

---

### params?

> `optional` **params?**: `Record`\<`string`, `string`\>

Key/value breakdown of this step's own input fields — e.g. a
`call-workflow` step's `targetInput` — for a detail list in the UI
instead of cramming everything into `label`'s single line.
