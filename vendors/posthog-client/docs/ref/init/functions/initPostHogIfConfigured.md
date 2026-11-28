[**@saflib/vendors-posthog-client**](../../index.md)

---

# Function: initPostHogIfConfigured()

> **initPostHogIfConfigured**(`options?`): `void`

Optional PostHog init when an API key is available.

Product events reach PostHog through `@saflib/vue`'s common event logger, which
calls `globalThis.posthog.capture` when the client is loaded. Call this once
from your SPA `main.ts`. Prefer this over makePosthogScriptTag so CSP
can omit `script-src 'unsafe-inline'`.

## Parameters

| Parameter  | Type                                                          | Description                                                                                                                                                     |
| ---------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`InitPostHogOptions`](../type-aliases/InitPostHogOptions.md) | Merged over [DEFAULT\_INIT\_OPTIONS](../variables/DEFAULT_INIT_OPTIONS.md) (later keys win). Pass `apiKey` from the app entry so Vite inlines `VITE_POSTHOG_*`. |

## Returns

`void`
