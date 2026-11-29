[**@saflib/errors-vue**](../../../index.md)

---

# Function: createClientErrorCallback()

> **createClientErrorCallback**(`options?`): (`app`) => `void`

Vue `createApp` callback: log and report Vue errors and unhandled promise
rejections (see `reportClientErrorToBackend`). For Sentry, use `createSentryCallback` from
`@saflib/vendors-sentry-client`.

## Parameters

| Parameter  | Type                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| `options?` | [`ClientErrorCallbackOptions`](../interfaces/ClientErrorCallbackOptions.md) |

## Returns

(`app`) => `void`
