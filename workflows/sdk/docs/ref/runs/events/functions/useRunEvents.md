[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useRunEvents()

> **useRunEvents**(`runId`): `void`

Same-origin SSE (the workflows API is mounted into dev-site-http itself),
so a plain `EventSource` is enough here — no need for `node-log-sdk`'s
fetch+ReadableStream workaround, which exists specifically for
cross-subdomain cookie handling that doesn't apply to this mount.
The event payload is a coarse hint only; this invalidates the run row
and merges any logs newer than the current tip onto page 0.

Reconnects on its own when the browser gives up: `EventSource` only
retries by itself while the server keeps answering with an event
stream — one non-stream response (e.g. the proxy's 502 while the
dev-site restarts) closes it for good, and the page silently stopped
getting live logs until a reload. Every re-open also catches up on
whatever changed while disconnected.

## Parameters

| Parameter | Type                                          |
| --------- | --------------------------------------------- |
| `runId`   | `MaybeRefOrGetter`\<`string` \| `undefined`\> |

## Returns

`void`
