[**@saflib/new-workflows**](../../index.md)

---

# Variable: FREEFORM\_MESSAGE\_MARKER

> `const` **FREEFORM\_MESSAGE\_MARKER**: `"Direct agent message (does not advance the workflow)"` = `"Direct agent message (does not advance the workflow)"`

Content of the `tool` log row written immediately before a direct
message's `agent-input` row. It's how the message list (sidebar) tells a
direct message apart from a step's own prompt — keep it stable.
