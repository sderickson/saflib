**@saflib/analytics-http**

---

# @saflib/analytics-http

## Interfaces

| Interface                                                              | Description                                                                                                                       |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [ProductEventsRouterOptions](interfaces/ProductEventsRouterOptions.md) | Options for [createProductEventsRouter](functions/createProductEventsRouter.md): which events browsers may send, and rate limits. |

## Variables

| Variable                                              | Description                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| [MAX\_CONTEXT\_BYTES](variables/MAX_CONTEXT_BYTES.md) | Largest `context` (the event's properties) accepted, as JSON. |

## Functions

| Function                                                            | Description                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createProductEventsRouter](functions/createProductEventsRouter.md) | `POST /product-events`: browser product events, recorded like server-side ones (logs DB, Prometheus counter, the analytics vendor). Mounts every group in `routers.ts` with this router's settings in context.                                        |
| [productEventNames](functions/productEventNames.md)                 | The event names a product declares: every `event` enum (or const) under the spec's `ProductEvent` schema, following `$ref`s and `oneOf`/`anyOf`. Pass the result as `allowedEvents`, so declaring an event in the spec is what lets browsers send it. |
