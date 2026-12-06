[**@saflib/workflows-sdk**](../../index.md)

---

# runs/events

## Functions

| Function                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [useRunEvents](functions/useRunEvents.md) | Same-origin SSE (the workflows API is mounted into dev-site-http itself), so a plain `EventSource` is enough here — no need for `node-log-sdk`'s fetch+ReadableStream workaround, which exists specifically for cross-subdomain cookie handling that doesn't apply to this mount. The event payload is a coarse hint only; this invalidates the run row and merges any logs newer than the current tip onto page 0. |
