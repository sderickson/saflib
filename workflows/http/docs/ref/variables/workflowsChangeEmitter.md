[**@saflib/workflows-http**](../index.md)

---

# Variable: workflowsChangeEmitter

> `const` **workflowsChangeEmitter**: `InProcessChangeEmitter`

Module-level singleton, same pattern as `workflowsDbManager` — one
emitter shared by every request in this process. Each run gets its own
channel (`workflow-run:<runId>`) via the emitter's per-channel
buffering/subscription — `@saflib/notify`'s `channel_id` is a routing
key only, so this is the naming this package (not notify) is
responsible for choosing clearly.
