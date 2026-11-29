[**@saflib/new-workflows**](../../index.md)

---

# Interface: LogChunk

## Properties

### channel

> **channel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

---

### content

> **content**: `string`

---

### level

> **level**: `"info"` \| `"warn"` \| `"error"`

---

### sourceRunId?

> `optional` **sourceRunId?**: `string`

The run/step that produced this chunk. Stamped by the engine as the
chunk leaves `runStep` (steps never set these themselves), so a
nested child's chunks keep their own child run/step even after
`call-workflow` forwards them up into the parent's stream.

---

### sourceStepIndex?

> `optional` **sourceStepIndex?**: `number`
