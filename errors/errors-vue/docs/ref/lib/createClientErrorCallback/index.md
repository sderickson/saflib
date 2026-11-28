[**@saflib/errors-vue**](../../index.md)

---

# lib/createClientErrorCallback

## Interfaces

| Interface                                                              | Description |
| ---------------------------------------------------------------------- | ----------- |
| [ClientErrorCallbackOptions](interfaces/ClientErrorCallbackOptions.md) | -           |

## Functions

| Function                                                            | Description                                                                                                                                                                                           |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createClientErrorCallback](functions/createClientErrorCallback.md) | Vue `createApp` callback: log and report Vue errors and unhandled promise rejections (see `reportClientErrorToBackend`). For Sentry, use `createSentryCallback` from `@saflib/vendors-sentry-client`. |
