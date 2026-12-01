[**@saflib/node-log-http**](../../index.md)

---

# lib/devLogBuffer

## Classes

| Class                                                     | Description                                                                                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [DevLogBufferTransport](classes/DevLogBufferTransport.md) | Winston transport that appends to the in-memory ring buffer. No-ops until [enableDevLogBuffer](functions/enableDevLogBuffer.md) has been called. |

## Interfaces

| Interface                                | Description |
| ---------------------------------------- | ----------- |
| [DevLogEntry](interfaces/DevLogEntry.md) | -           |

## Functions

| Function                                                                | Description                                                                                                                            |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [createDevLogBufferTransport](functions/createDevLogBufferTransport.md) | -                                                                                                                                      |
| [enableDevLogBuffer](functions/enableDevLogBuffer.md)                   | Enable the ring buffer (idempotent). Intended for `DEPLOYMENT_NAME=development`.                                                       |
| [getDevLogs](functions/getDevLogs.md)                                   | Snapshot of buffered logs. When `afterId` is set, only entries with `id > afterId` are returned (same semantics as SSE Last-Event-ID). |
| [isDevLogBufferEnabled](functions/isDevLogBufferEnabled.md)             | Whether the in-memory buffer is capturing logs.                                                                                        |
| [resetDevLogBufferForTests](functions/resetDevLogBufferForTests.md)     | Clear buffer and reset ids — for tests only.                                                                                           |
| [subscribeDevLogs](functions/subscribeDevLogs.md)                       | Subscribe to new log entries. Returns an unsubscribe function.                                                                         |
