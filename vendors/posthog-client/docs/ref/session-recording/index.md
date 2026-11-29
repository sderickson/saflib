[**@saflib/vendors-posthog-client**](../index.md)

---

# session-recording

## Functions

| Function                                                                      | Description                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [makeSessionRecordingTextMasker](functions/makeSessionRecordingTextMasker.md) | Builds a masker that keeps the app's own UI strings readable in recordings and replaces everything else (user and client data) with asterisks. Pass the app's `stringToKeyMap` from `makeReverseTComposable` (`@saflib/vue`): text that exactly matches a known UI string stays visible. |
| [sessionRecordingMaskingOptions](functions/sessionRecordingMaskingOptions.md) | PostHog options that run every text node through `maskText`. Without a masker, all text is replaced with asterisks.                                                                                                                                                                      |
