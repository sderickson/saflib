**@saflib/node-log-http**

---

# @saflib/node-log-http

## Interfaces

| Interface                                | Description |
| ---------------------------------------- | ----------- |
| [DevLogEntry](interfaces/DevLogEntry.md) | -           |

## Functions

| Function                                                                | Description                                                                                                                                                                           |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createDevLogBufferTransport](functions/createDevLogBufferTransport.md) | -                                                                                                                                                                                     |
| [createDevLogsRouter](functions/createDevLogsRouter.md)                 | Development-only Winston log viewer: every group in `routers.ts` (`GET /dev/logs`, `GET /dev/logs/stream`). Gated on `DEPLOYMENT_NAME=development` and the ring buffer being enabled. |
| [enableDevLogBuffer](functions/enableDevLogBuffer.md)                   | Enable the ring buffer (idempotent). Intended for `DEPLOYMENT_NAME=development`.                                                                                                      |
| [getDevLogs](functions/getDevLogs.md)                                   | Snapshot of buffered logs. When `afterId` is set, only entries with `id > afterId` are returned (same semantics as SSE Last-Event-ID).                                                |
| [isDevLogBufferEnabled](functions/isDevLogBufferEnabled.md)             | Whether the in-memory buffer is capturing logs.                                                                                                                                       |
| [resetDevLogBufferForTests](functions/resetDevLogBufferForTests.md)     | Clear buffer and reset ids — for tests only.                                                                                                                                          |
| [subscribeDevLogs](functions/subscribeDevLogs.md)                       | Subscribe to new log entries. Returns an unsubscribe function.                                                                                                                        |
