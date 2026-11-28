[**@saflib/vendors-posthog-client**](../../index.md)

---

# Function: makeSessionRecordingTextMasker()

> **makeSessionRecordingTextMasker**(`knownStrings`): (`text`) => `string`

Builds a masker that keeps the app's own UI strings readable in recordings
and replaces everything else (user and client data) with asterisks. Pass the
app's `stringToKeyMap` from `makeReverseTComposable` (`@saflib/vue`): text
that exactly matches a known UI string stays visible.

## Parameters

| Parameter          | Type                            |
| ------------------ | ------------------------------- |
| `knownStrings`     | \{ `get`(`text`): `unknown`; \} |
| `knownStrings.get` | (`text`) => `unknown`           |

## Returns

(`text`) => `string`
