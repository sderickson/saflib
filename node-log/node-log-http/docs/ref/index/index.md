[**@saflib/node-log-http**](../index.md)

---

# index

## Functions

| Function                                                | Description                                                                                                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createDevLogsRouter](functions/createDevLogsRouter.md) | Development-only Winston log viewer: every group in `routers.ts` (`GET /dev/logs`, `GET /dev/logs/stream`). Gated on `DEPLOYMENT_NAME=development` and the ring buffer being enabled. |

## References

### createDevLogBufferTransport

Re-exports [createDevLogBufferTransport](../lib/devLogBuffer/functions/createDevLogBufferTransport.md)

---

### DevLogEntry

Re-exports [DevLogEntry](../lib/devLogBuffer/interfaces/DevLogEntry.md)

---

### enableDevLogBuffer

Re-exports [enableDevLogBuffer](../lib/devLogBuffer/functions/enableDevLogBuffer.md)

---

### getDevLogs

Re-exports [getDevLogs](../lib/devLogBuffer/functions/getDevLogs.md)

---

### isDevLogBufferEnabled

Re-exports [isDevLogBufferEnabled](../lib/devLogBuffer/functions/isDevLogBufferEnabled.md)

---

### resetDevLogBufferForTests

Re-exports [resetDevLogBufferForTests](../lib/devLogBuffer/functions/resetDevLogBufferForTests.md)

---

### subscribeDevLogs

Re-exports [subscribeDevLogs](../lib/devLogBuffer/functions/subscribeDevLogs.md)
