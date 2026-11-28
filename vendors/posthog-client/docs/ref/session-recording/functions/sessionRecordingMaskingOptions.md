[**@saflib/vendors-posthog-client**](../../index.md)

---

# Function: sessionRecordingMaskingOptions()

> **sessionRecordingMaskingOptions**(`maskText?`): `Pick`\<`PostHogConfig`, `"session_recording"`\>

PostHog options that run every text node through `maskText`. Without a
masker, all text is replaced with asterisks.

## Parameters

| Parameter   | Type                 |
| ----------- | -------------------- |
| `maskText?` | (`text`) => `string` |

## Returns

`Pick`\<`PostHogConfig`, `"session_recording"`\>
