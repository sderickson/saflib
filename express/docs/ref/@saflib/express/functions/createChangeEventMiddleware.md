[**@saflib/express**](../../../index.md)

---

# Function: createChangeEventMiddleware()

> **createChangeEventMiddleware**(`options`): `Handler`

Publishes a ChangeEvent on the resolved channel after a non-read request.
Mount after OpenAPI binding so `req.openapi.schema.operationId` is set.

- Foreground requests publish when a 2xx response finishes.
- Job deliveries (the request context has a `jobId`) don't publish: the
  jobs runtime records the job's outcome only after the response arrives,
  so a client refetching on the event would still see the job running. The
  event goes back in the [DEFERRED\_CHANGE\_EVENT\_HEADER](../variables/DEFERRED_CHANGE_EVENT_HEADER.md) response
  header, whatever the status, and the runtime publishes it once the
  outcome (succeeded, retry or dead) is saved.

## Parameters

| Parameter | Type                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| `options` | [`CreateChangeEventMiddlewareOptions`](../interfaces/CreateChangeEventMiddlewareOptions.md) |

## Returns

`Handler`
