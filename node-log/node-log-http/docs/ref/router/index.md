[**@saflib/node-log-http**](../index.md)

---

# router

## Functions

| Function                                                | Description                                                                                                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createDevLogsRouter](functions/createDevLogsRouter.md) | Development-only Winston log viewer: every group in `routers.ts` (`GET /dev/logs`, `GET /dev/logs/stream`). Gated on `DEPLOYMENT_NAME=development` and the ring buffer being enabled. |
