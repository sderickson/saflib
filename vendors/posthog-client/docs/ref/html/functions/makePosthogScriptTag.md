[**@saflib/vendors-posthog-client**](../../index.md)

---

# Function: makePosthogScriptTag()

> **makePosthogScriptTag**(): `HtmlTagDescriptor`

Legacy PostHog loading script for Vite `transformIndexHtml`.
Prefer initPostHogIfConfigured — this inline snippet requires
`script-src 'unsafe-inline'` and weakens XSS defenses.

## Returns

`HtmlTagDescriptor`
