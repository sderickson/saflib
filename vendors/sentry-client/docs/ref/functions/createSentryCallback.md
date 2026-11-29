[**@saflib/vendors-sentry-client**](../index.md)

---

# Function: createSentryCallback()

> **createSentryCallback**(`options?`): (`app`) => `void`

Vue `createApp` callback: log and report Vue errors and unhandled
rejections to Issues (see `reportClientErrorToBackend`). Init Sentry when `VITE_CLIENT_SENTRY_DSN` is set (skipped
on `*.localhost`).

## Parameters

| Parameter  | Type                                                              |
| ---------- | ----------------------------------------------------------------- |
| `options?` | [`SentryCallbackOptions`](../interfaces/SentryCallbackOptions.md) |

## Returns

(`app`) => `void`
