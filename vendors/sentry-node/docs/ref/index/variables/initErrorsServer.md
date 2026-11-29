[**@saflib/vendors-sentry-node**](../../index.md)

---

# ~~Variable: initErrorsServer~~

> `const` **initErrorsServer**: (`options`) => `Promise`\<`void`\> = `configureSentry`

Wire Sentry as the process-level error service when `SENTRY_DSN` is set.
Skips when the DSN is missing or `"mock"`. Idempotent — subsequent calls are no-ops.
`@sentry/node` (~20MB and most of a second to load) is only imported when
Sentry is actually configured.

For local development, use `@saflib/errors-service` `configureMockErrors()` instead.

## Parameters

| Parameter  | Type                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| `options?` | [`SentryErrorServiceOptions`](../type-aliases/SentryErrorServiceOptions.md) |

## Returns

`Promise`\<`void`\>

## Deprecated

Use [configureSentry](../functions/configureSentry.md).
