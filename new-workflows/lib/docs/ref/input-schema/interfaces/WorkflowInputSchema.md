[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowInputSchema

Deliberately small JSON-Schema-_shaped_ subset — just enough for a CLI (or
dev-site form) to coerce named args into a workflow's input. Not a general
validator: no nesting, no `oneOf`, no patterns.

Standalone module so the dev-site SPA can import it without the workflow
engine barrel (git, copy steps, db, …).

## Properties

### properties

> **properties**: `Record`\<`string`, \{ `default?`: `string` \| `boolean` \| `number`; `description?`: `string`; `type`: `"string"` \| `"boolean"` \| `"number"`; \}\>

---

### required?

> `optional` **required?**: `string`[]

---

### type

> **type**: `"object"`
