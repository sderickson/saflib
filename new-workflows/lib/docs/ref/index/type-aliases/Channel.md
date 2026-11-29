[**@saflib/new-workflows**](../../index.md)

---

# Type Alias: Channel

> **Channel** = `WorkflowLogChannel`

Output channels a step's stream tags chunks with — `@saflib/
new-workflows-spec`'s `WorkflowLogChannel`/`WorkflowLogLevel` schemas
are the contract; `new-workflows-db` re-exports them (guarded against
drift there), and this just aliases to the names used throughout `lib`.
